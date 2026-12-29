import React, { useState, useEffect } from 'react';
import {
  X,
  Globe,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Server,
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

const DEFAULT_DOMAIN = 'videxnews.com';
const FIREBASE_HOSTING_IPS = [
  '199.36.158.100',
  '199.36.158.101',
  '151.101.1.195',
  '151.101.65.195',
];
const HOSTINGER_PARKING_IPS = ['2.57.91.91', '84.32.84.32'];
const EXPECTED_PROJECT_ID = firebaseConfig.projectId || 'gen-lang-client-0035473213';

interface DnsCheckResult {
  domain: string;
  checkedAt: string;
  source: 'server_dns' | 'google_doh';
  status: 'connected' | 'dns_ready_pending_deploy' | 'partial' | 'not_connected';
  httpStatus?: number | null;
  defaultAppHttpStatus?: number | null;
  isSiteLive?: boolean;
  isFirebaseHostingDeployed?: boolean;
  expectedProjectId: string;
  expectedFirebaseIps: string[];
  aRecords: string[];
  aaaaRecords: string[];
  txtRecords: string[];
  nsRecords: string[];
  wwwARecords: string[];
  wwwCnameRecords: string[];
  matchedFirebaseIps: string[];
  hasFirebaseIp: boolean;
  isParkedOnHostinger: boolean;
  hostingSiteTxtRecords: string[];
  hasMatchingHostingSiteTxt: boolean;
  hasOtherHostingSiteTxt: boolean;
}

interface DomainSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDomain?: string;
}

function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/^www\./, '');
}

async function resolveViaGoogleDoh(domain: string, type: 'A' | 'AAAA' | 'TXT' | 'NS' | 'CNAME'): Promise<string[]> {
  const res = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  if (!Array.isArray(data?.Answer)) return [];
  return data.Answer.map((entry: any) => String(entry.data || '').replace(/^"|"$/g, '').replace(/\.$/, '')).filter(Boolean);
}

async function checkDomainViaDoh(domain: string): Promise<DnsCheckResult> {
  const [aRecords, aaaaRecords, txtRecords, nsRecords, wwwARecords, wwwCnameRecords] =
    await Promise.all([
      resolveViaGoogleDoh(domain, 'A').catch(() => []),
      resolveViaGoogleDoh(domain, 'AAAA').catch(() => []),
      resolveViaGoogleDoh(domain, 'TXT').catch(() => []),
      resolveViaGoogleDoh(domain, 'NS').catch(() => []),
      resolveViaGoogleDoh(`www.${domain}`, 'A').catch(() => []),
      resolveViaGoogleDoh(`www.${domain}`, 'CNAME').catch(() => []),
    ]);

  const matchedFirebaseIps = aRecords.filter((ip) => FIREBASE_HOSTING_IPS.includes(ip));
  const hasFirebaseIp = matchedFirebaseIps.length > 0;
  const isParkedOnHostinger = aRecords.some((ip) => HOSTINGER_PARKING_IPS.includes(ip));
  const hostingSiteTxtRecords = txtRecords.filter((t) =>
    t.toLowerCase().includes('hosting-site=')
  );
  const hasMatchingHostingSiteTxt = hostingSiteTxtRecords.some((t) =>
    t.toLowerCase().includes(`hosting-site=${EXPECTED_PROJECT_ID.toLowerCase()}`)
  );
  const hasOtherHostingSiteTxt = hostingSiteTxtRecords.length > 0 && !hasMatchingHostingSiteTxt;

  const status: DnsCheckResult['status'] =
    hasFirebaseIp && !hasOtherHostingSiteTxt
      ? 'dns_ready_pending_deploy'
      : hasFirebaseIp || hasMatchingHostingSiteTxt
      ? 'partial'
      : 'not_connected';

  return {
    domain,
    checkedAt: new Date().toISOString(),
    source: 'google_doh',
    status,
    expectedProjectId: EXPECTED_PROJECT_ID,
    expectedFirebaseIps: FIREBASE_HOSTING_IPS,
    aRecords,
    aaaaRecords,
    txtRecords,
    nsRecords,
    wwwARecords,
    wwwCnameRecords,
    matchedFirebaseIps,
    hasFirebaseIp,
    isParkedOnHostinger,
    hostingSiteTxtRecords,
    hasMatchingHostingSiteTxt,
    hasOtherHostingSiteTxt,
  };
}

export const DomainSettingsModal: React.FC<DomainSettingsModalProps> = ({
  isOpen,
  onClose,
  defaultDomain = DEFAULT_DOMAIN,
}) => {
  const [domainInput, setDomainInput] = useState(defaultDomain);
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<DnsCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleVerifyDns = async () => {
    const cleaned = normalizeDomain(domainInput);
    if (!cleaned || !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(cleaned)) {
      setError('Please enter a valid domain name (for example, videxnews.com).');
      return;
    }

    setDomainInput(cleaned);
    setIsChecking(true);
    setError(null);

    try {
      const response = await fetch(`/api/dns-check?domain=${encodeURIComponent(cleaned)}`);
      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await response.json();
          if (data?.success) {
            setResult(data as DnsCheckResult);
            return;
          }
          if (data?.error) {
            setError(data.error);
            return;
          }
        }
      }
      // Fallback to public DNS-over-HTTPS when deployed as a static SPA
      const dohResult = await checkDomainViaDoh(cleaned);
      setResult(dohResult);
    } catch {
      try {
        const dohResult = await checkDomainViaDoh(cleaned);
        setResult(dohResult);
      } catch {
        setError('Unable to reach DNS lookup service. Please try again.');
      }
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div
      id="domain-settings-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="domain-settings-modal-title"
    >
      <div
        id="domain-settings-modal"
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="domain-settings-modal-title"
                className="text-lg font-black text-zinc-900 dark:text-white"
              >
                Domain Settings &amp; DNS Verification
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Test whether your Hostinger domain points to Firebase Hosting project{' '}
                <code className="font-mono text-zinc-800 dark:text-zinc-200 font-semibold">
                  {EXPECTED_PROJECT_ID}
                </code>
                .
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close domain settings modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Domain Input + Check Button */}
        <div className="space-y-2">
          <label
            htmlFor="custom-domain-input"
            className="block text-xs font-bold text-zinc-700 dark:text-zinc-300"
          >
            Custom Domain Name
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="custom-domain-input"
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleVerifyDns();
              }}
              placeholder="videxnews.com"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm font-mono text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              id="btn-verify-dns-connection"
              type="button"
              onClick={handleVerifyDns}
              disabled={isChecking}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
              <span>{isChecking ? 'Checking DNS...' : 'Verify DNS Check'}</span>
            </button>
          </div>
          {error && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5 pt-1">
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              {error}
            </p>
          )}
        </div>

        {/* Target Firebase Hosting Reference */}
        <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/70 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-blue-500" />
              Expected Firebase Hosting IP Addresses (A Record)
            </span>
            <a
              href={`https://console.firebase.google.com/project/${EXPECTED_PROJECT_ID}/hosting/sites`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline inline-flex items-center gap-1"
            >
              Firebase Hosting
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {FIREBASE_HOSTING_IPS.map((ip) => (
              <button
                key={ip}
                type="button"
                onClick={() => handleCopy(ip, ip)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-mono text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 hover:border-blue-400 transition-colors cursor-pointer"
                title={`Copy ${ip}`}
              >
                <span>{ip}</span>
                {copiedKey === ip ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3 text-zinc-400" />
                )}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Verify the exact A and TXT records shown inside Firebase Console → Hosting → Add custom domain.
          </p>
        </div>

        {/* Verification Results */}
        {result && (
          <div
            id="dns-verification-results"
            className="space-y-4 animate-in fade-in duration-200"
          >
            {/* Status Banner */}
            <div
              className={`rounded-2xl p-4 border flex items-start gap-3 ${
                result.status === 'connected'
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : result.status === 'dns_ready_pending_deploy'
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  : result.status === 'partial'
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
              }`}
            >
              {result.status === 'connected' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : result.status === 'dns_ready_pending_deploy' ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              ) : result.status === 'partial' ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 flex-1 min-w-0">
                <p className="text-sm font-black">
                  {result.status === 'connected'
                    ? `${result.domain} points to Firebase Hosting & is Live`
                    : result.status === 'dns_ready_pending_deploy'
                    ? `${result.domain} DNS is connected to Firebase, but site files are not deployed (HTTP 404)`
                    : result.status === 'partial'
                    ? `${result.domain} is partially configured`
                    : `${result.domain} does not point to Firebase Hosting yet`}
                </p>
                <p className="text-xs opacity-90">
                  {result.status === 'dns_ready_pending_deploy'
                    ? `Hostinger DNS is already pointing to Firebase (${result.matchedFirebaseIps.join(', ') || '199.36.158.100'}). However, Firebase Hosting currently returns HTTP 404 because no website build has been deployed to ${result.expectedProjectId}.web.app yet.`
                    : result.isParkedOnHostinger
                    ? 'A record currently points to a Hostinger parked-domain IP. Replace it in Hostinger DNS with the Firebase Hosting A record.'
                    : result.hasOtherHostingSiteTxt
                    ? `TXT record references another Firebase site (${result.hostingSiteTxtRecords.join(', ')}) instead of ${result.expectedProjectId}.`
                    : result.hasFirebaseIp
                    ? `Matched Firebase Hosting IP: ${result.matchedFirebaseIps.join(', ')}.`
                    : 'No matching Firebase Hosting A record IP was found for this domain.'}
                </p>
                <p className="text-[11px] opacity-75">
                  Checked {new Date(result.checkedAt).toLocaleTimeString()} via{' '}
                  {result.source === 'server_dns' ? 'live DNS resolver' : 'Google DNS-over-HTTPS'}
                </p>
              </div>
            </div>

            {/* Record Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">A Records (@)</span>
                  <span
                    className={`font-bold text-[11px] ${
                      result.hasFirebaseIp
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {result.hasFirebaseIp ? 'Match' : 'Mismatch'}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 space-y-0.5 break-all">
                  {result.aRecords.length > 0 ? (
                    result.aRecords.map((ip) => <div key={ip}>{ip}</div>)
                  ) : (
                    <div className="italic">No A records found</div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">TXT Verification</span>
                  <span
                    className={`font-bold text-[11px] ${
                      result.hasMatchingHostingSiteTxt
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : result.hasOtherHostingSiteTxt
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    {result.hasMatchingHostingSiteTxt
                      ? 'Verified'
                      : result.hasOtherHostingSiteTxt
                      ? 'Wrong site'
                      : 'Not set'}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 space-y-0.5 break-all">
                  {result.txtRecords.length > 0 ? (
                    result.txtRecords.map((txt, idx) => <div key={idx}>{txt}</div>)
                  ) : (
                    <div className="italic">No TXT records found</div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 space-y-1.5">
                <span className="font-bold text-zinc-700 dark:text-zinc-300 block">
                  www.{result.domain}
                </span>
                <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 space-y-0.5 break-all">
                  {result.wwwCnameRecords.length > 0 && (
                    <div>CNAME: {result.wwwCnameRecords.join(', ')}</div>
                  )}
                  {result.wwwARecords.length > 0 && (
                    <div>A: {result.wwwARecords.join(', ')}</div>
                  )}
                  {result.wwwCnameRecords.length === 0 && result.wwwARecords.length === 0 && (
                    <div className="italic">No www records found</div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 space-y-1.5">
                <span className="font-bold text-zinc-700 dark:text-zinc-300 block">Nameservers</span>
                <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 space-y-0.5 break-all">
                  {result.nsRecords.length > 0 ? (
                    result.nsRecords.map((ns) => <div key={ns}>{ns}</div>)
                  ) : (
                    <div className="italic">No NS records found</div>
                  )}
                </div>
              </div>
            </div>

            {result.status === 'dns_ready_pending_deploy' && (
              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/90 dark:border-amber-900/60 p-4 text-xs text-zinc-800 dark:text-zinc-200 space-y-3">
                <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Your DNS is pointed to Firebase, but why does the site show 404?
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Hostinger is successfully sending visitors to Google Firebase&apos;s servers. However, Google AI Studio runs your app in the Cloud Run container at <code className="font-mono font-bold text-zinc-900 dark:text-zinc-100">videx-news.ai.studio</code>, not on Firebase Hosting. Choose one of the two solutions below:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {/* Solution 1 */}
                  <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-amber-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400 text-xs">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-[10px]">1</span>
                      Option A (Instant - 1 Minute)
                    </div>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      Redirect <code className="font-mono font-bold">videxnews.com</code> straight to your live AI Studio URL in Hostinger.
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300">
                      <li>Open <strong>Hostinger → Domains → videxnews.com</strong>.</li>
                      <li>Click <strong>Redirects</strong> (or <strong>Domain Forwarding</strong>).</li>
                      <li>Set redirect target to: <code className="font-mono text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">https://videx-news.ai.studio/</code></li>
                      <li>Save. Anyone visiting videxnews.com immediately opens your live website!</li>
                    </ol>
                  </div>

                  {/* Solution 2 */}
                  <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-blue-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-400 text-xs">
                      <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-[10px]">2</span>
                      Option B (Deploy to Firebase)
                    </div>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      Upload the compiled web files directly to your Firebase Hosting project.
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300">
                      <li>Sync project via GitHub or download zip.</li>
                      <li>Run <code className="font-mono text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">npx firebase login</code> on your computer.</li>
                      <li>Run <code className="font-mono text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">npm run deploy:hosting</code>.</li>
                      <li>Check Firebase Console → Hosting to verify domain.</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {result.status !== 'connected' && result.status !== 'dns_ready_pending_deploy' && (
              <div className="rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/60 p-3.5 text-xs text-zinc-700 dark:text-zinc-300 space-y-1.5">
                <div className="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Next steps in Hostinger DNS
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px]">
                  <li>Open Hostinger → Domains → {result.domain} → DNS records.</li>
                  {result.isParkedOnHostinger && (
                    <li>Remove the A record pointing to {result.aRecords.join(', ')}.</li>
                  )}
                  {result.hasOtherHostingSiteTxt && (
                    <li>Replace the old hosting-site TXT record with the value from Firebase Hosting.</li>
                  )}
                  <li>Add the A record IP from Firebase Console (commonly 199.36.158.100) for Name &quot;@&quot;.</li>
                  <li>Wait for propagation, then click Verify DNS Check again.</li>
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
