import React, { useState, useMemo, useEffect } from 'react';
import {
  Camera,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  ThumbsUp,
  Share2,
  Filter,
  Search,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Send,
  Building,
  Upload,
  Radio,
  Eye,
  Bookmark,
} from 'lucide-react';
import { getStoredReadLaterArticles, toggleReadLaterArticle, isArticleInReadLater } from '../utils/readLaterUtils';

interface GroundReport {
  id: string;
  title: string;
  district: string;
  location: string;
  category: 'civic' | 'infrastructure' | 'weather' | 'event';
  description: string;
  reporterName: string;
  timestamp: string;
  corroborations: number;
  status: 'verified' | 'investigating' | 'dispatched';
  statusLabel: string;
  hasMedia: boolean;
}

const INITIAL_REPORTS: GroundReport[] = [
  {
    id: 'gr-1',
    title: 'Severe waterlogging at Old Bus Stand junction causing 2-km traffic gridlock.',
    district: 'West Godavari',
    location: 'Eluru Old Bus Stand',
    category: 'civic',
    description:
      'Continuous downpour since 5 AM led to clogged stormwater drains. Municipal drainage pumps deployed, but vehicle movement diverted through bypass road.',
    reporterName: 'Suresh V. (Citizen Stringer)',
    timestamp: '25 mins ago',
    corroborations: 34,
    status: 'dispatched',
    statusLabel: 'Bureau Reporter Dispatched',
    hasMedia: true,
  },
  {
    id: 'gr-2',
    title: 'New flyover lighting system operational ahead of festival rush.',
    district: 'Krishna',
    location: 'Benz Circle Flyover, Vijayawada',
    category: 'infrastructure',
    description:
      'All 140 LED high-mast illumination fixtures turned on today. Traffic police monitoring entry ramps for festival weekend transit.',
    reporterName: 'K. R. Rao (Local Resident)',
    timestamp: '2 hours ago',
    corroborations: 68,
    status: 'verified',
    statusLabel: 'Verified by Desk',
    hasMedia: true,
  },
  {
    id: 'gr-3',
    title: 'High tides and beach erosion warning along Bheemili coastline.',
    district: 'Visakhapatnam',
    location: 'Bheemili Beach Road',
    category: 'weather',
    description:
      'Fishermen advised against venturing into deep waters due to 2.8m waves. Coastal security police stationed patrol barricades.',
    reporterName: 'Anand Kumar (Coastal Watch)',
    timestamp: '4 hours ago',
    corroborations: 82,
    status: 'verified',
    statusLabel: 'Verified by Desk',
    hasMedia: true,
  },
  {
    id: 'gr-4',
    title: 'Panchayat drinking water pipeline repaired after 48-hour outage.',
    district: 'Guntur',
    location: 'Tenali Rural Mandal',
    category: 'civic',
    description:
      'Following citizen dispatches on Videx yesterday, municipal water works team replaced the cracked valve at Tenali pumping station.',
    reporterName: 'Lakshmi P.',
    timestamp: '6 hours ago',
    corroborations: 45,
    status: 'verified',
    statusLabel: 'Resolved & Verified',
    hasMedia: true,
  },
];

interface CitizenJournalismPageProps {
  onBack?: () => void;
  onNavigate?: (page: string) => void;
}

export const CitizenJournalismPage: React.FC<CitizenJournalismPageProps> = ({ onBack, onNavigate }) => {
  const [reports, setReports] = useState<GroundReport[]>(INITIAL_REPORTS);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [corroboratedIds, setCorroboratedIds] = useState<Set<string>>(new Set());
  const [readLaterIds, setReadLaterIds] = useState<string[]>(() =>
    getStoredReadLaterArticles().map((a) => a.id)
  );

  useEffect(() => {
    const handleReadLaterUpdate = () => {
      setReadLaterIds(getStoredReadLaterArticles().map((a) => a.id));
    };
    window.addEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
    return () => window.removeEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
  }, []);

  // Incident submission modal
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [districtInput, setDistrictInput] = useState('West Godavari');
  const [locationInput, setLocationInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');
  const [reporterInput, setReporterInput] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const districts = useMemo(() => {
    return [
      'all',
      'West Godavari',
      'East Godavari',
      'Krishna',
      'Guntur',
      'Visakhapatnam',
      'Tirupati',
      'Kurnool',
      'Anantapur',
      'Nellore',
    ];
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchDist = selectedDistrict === 'all' || r.district === selectedDistrict;
      const matchSearch =
        searchQuery.trim() === '' ||
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchDist && matchSearch;
    });
  }, [reports, selectedDistrict, searchQuery]);

  const handleCorroborate = (id: string) => {
    if (corroboratedIds.has(id)) return;
    setCorroboratedIds((prev) => new Set([...prev, id]));
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, corroborations: r.corroborations + 1 } : r))
    );
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !locationInput.trim()) return;

    const newReport: GroundReport = {
      id: `gr-${Date.now()}`,
      title: titleInput.trim(),
      district: districtInput,
      location: locationInput.trim(),
      category: 'civic',
      description: descriptionInput.trim() || 'Field dispatch reported via citizen mobile desk.',
      reporterName: reporterInput.trim() || 'Citizen Reporter',
      timestamp: 'Just now',
      corroborations: 1,
      status: 'investigating',
      statusLabel: 'Under Desk Review',
      hasMedia: true,
    };

    setReports([newReport, ...reports]);
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setShowSubmitModal(false);
      setTitleInput('');
      setLocationInput('');
      setDescriptionInput('');
      setReporterInput('');
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pb-20 select-none">
      {/* Top Header */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {onBack && (
                  <button
                    onClick={onBack}
                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors mr-1 cursor-pointer"
                    aria-label="Go back"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Radio className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Citizen Journalism Network</span>
                  <span aria-hidden="true">·</span>
                  <span>Hyper-Local Ground Dispatches</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                Ground Reporter Dispatch & Civic Desk
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
                Every citizen is a reporter. Send breaking local eyewitness reports, municipal issues, and community updates directly to district newsrooms.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Submit Ground Report</span>
              </button>
            </div>
          </div>

          {/* District & Search Controls */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search ground reports by location, road, or incident..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-white placeholder-zinc-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {districts.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDistrict(d)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer capitalize ${
                    selectedDistrict === d
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {d === 'all' ? 'All 26 Districts' : d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Reports List */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <span>Live Field Reports</span>
            <span className="text-xs font-medium text-zinc-500">({filteredReports.length} reports)</span>
          </h2>
          <span className="text-xs text-zinc-500 font-mono">Geo-Tagged & Corroborated</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReports.map((report) => {
            const hasCorroborated = corroboratedIds.has(report.id);
            return (
              <div
                key={report.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 transition-all shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      {report.district}
                    </span>
                    <span className="text-xs text-zinc-400 font-mono">{report.timestamp}</span>
                  </div>

                  <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-snug">
                    {report.title}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-2 mb-3">
                    <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span>{report.location}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {report.description}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {report.statusLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">

                    <button
                      type="button"
                      onClick={() => handleCorroborate(report.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        hasCorroborated
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${hasCorroborated ? 'fill-emerald-600' : ''}`} />
                      <span>{report.corroborations} Witnessed</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submit Report Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Send Ground Eyewitness Report
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                ✕
              </button>
            </div>

            {submitSuccess ? (
              <div className="py-8 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h4 className="text-base font-bold text-zinc-900 dark:text-white">
                  Report Received by District Desk
                </h4>
                <p className="text-xs text-zinc-500 mt-1">
                  Thank you! Your dispatch has been routed to our regional reporters for confirmation and coverage.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReport} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Headline / What is happening? *
                  </label>
                  <input
                    type="text"
                    required
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="e.g. Water pipe break at Main Market Road"
                    className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-white placeholder-zinc-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      District *
                    </label>
                    <select
                      value={districtInput}
                      onChange={(e) => setDistrictInput(e.target.value)}
                      className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-white"
                    >
                      {districts.filter((d) => d !== 'all').map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Exact Location / Landmark *
                    </label>
                    <input
                      type="text"
                      required
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder="e.g. RTC Complex Gate 2"
                      className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-white placeholder-zinc-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Details & Incident Description
                  </label>
                  <textarea
                    rows={3}
                    value={descriptionInput}
                    onChange={(e) => setDescriptionInput(e.target.value)}
                    placeholder="Provide more context (timing, vehicles involved, municipal response)..."
                    className="w-full p-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-white placeholder-zinc-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
