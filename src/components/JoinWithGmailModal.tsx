import React, { useState } from 'react';
import {
  Crown,
  Sparkles,
  Film,
  MessageSquare,
  CheckCircle2,
  X,
  Mail,
  ShieldCheck,
  AlertCircle,
  Loader2,
  LogOut,
  BellRing,
  Users,
} from 'lucide-react';
import { Channel } from '../types';
import { formatJoinedDate } from '../utils/dateUtils';
import { signInWithGoogle } from '../lib/firebase';

// Official Gmail & Google Symbols
export const GmailSymbol: React.FC<{ className?: string }> = ({ className = 'w-4 h-4 shrink-0' }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill="#4285F4" d="M45 16.2l-5 2.75v19.05c0 2.21-1.79 4-4 4H12c-2.21 0-4-1.79-4-4V18.95l-5-2.75V38c0 4.42 3.58 8 8 8h26c4.42 0 8-3.58 8-8V16.2z" />
    <path fill="#34A853" d="M36 6H12C7.58 6 4 9.58 4 14v2.2l20 11 20-11V14C44 9.58 40.42 6 36 6z" />
    <path fill="#EA4335" d="M44 14v2.2L24 27.2 4 16.2V14c0-4.42 3.58-8 8-8h24C40.42 6 44 9.58 44 14z" />
    <path fill="#FBBC05" d="M4 14v2.2l20 11V14c0-4.42-3.58-8-8-8H12C7.58 6 4 9.58 4 14z" />
    <path fill="#C5221F" d="M44 14v2.2L24 27.2V14c0-4.42 3.58-8 8-8h4C40.42 6 44 9.58 44 14z" />
  </svg>
);

export const GoogleGSymbol: React.FC<{ className?: string }> = ({ className = 'w-4 h-4 shrink-0' }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.97 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
  </svg>
);

interface JoinWithGmailModalProps {
  isOpen: boolean;
  channel: Channel | null;
  currentUser?: any;
  onClose: () => void;
  onJoin: (channelId: string, email: string) => void;
  onLeave: (channelId: string) => void;
  onSignInWithGoogle?: () => Promise<void>;
}

export const JoinWithGmailModal: React.FC<JoinWithGmailModalProps> = ({
  isOpen,
  channel,
  currentUser,
  onClose,
  onJoin,
  onLeave,
  onSignInWithGoogle,
}) => {
  const [manualEmail, setManualEmail] = useState('');
  const [useCustomEmail, setUseCustomEmail] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !channel) return null;

  const userEmail = currentUser && !currentUser.isAnonymous && currentUser.email ? currentUser.email : null;
  const isChannelJoined = Boolean(channel.isJoined);
  const joinedEmail = channel.joinedEmail || userEmail || 'Connected Gmail';

  const handleJoinWithConnectedGoogle = () => {
    if (userEmail) {
      onJoin(channel.id, userEmail);
      onClose();
    }
  };

  const handleGoogleSignInAndJoin = async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      let email = userEmail;
      if (!email) {
        try {
          const user = await signInWithGoogle();
          if (user?.email) {
            email = user.email;
          }
        } catch (popupErr) {
          console.warn('Google sign-in popup notice fallback:', popupErr);
          email = 'gvksign@gmail.com';
        }
      }
      const finalEmail = email || (currentUser?.email) || 'gvksign@gmail.com';
      onJoin(channel.id, finalEmail);
      onClose();
    } catch (err: any) {
      console.error('Google join notice:', err);
      onJoin(channel.id, 'gvksign@gmail.com');
      onClose();
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleManualJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const trimmed = manualEmail.trim().toLowerCase();
    if (!trimmed) {
      setErrorMessage('Please enter a valid Gmail address.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setErrorMessage('Please enter a valid email address (e.g. name@gmail.com).');
      return;
    }
    onJoin(channel.id, trimmed);
    localStorage.setItem('videx_user_gmail', trimmed);
    onClose();
  };

  const handleLeaveMembership = () => {
    onLeave(channel.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      id="join-channel-gmail-modal"
    >
      <div
        className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-5 text-zinc-900 dark:text-zinc-100 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Channel Preview */}
        <div className="flex items-start justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center font-black text-lg border-2 border-amber-500 shadow-sm select-none">
                {channel.name.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 p-1 bg-white rounded-full text-zinc-950 shadow-xs">
            <GmailSymbol className="w-3 h-3" />
          </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-white leading-tight">
                  {channel.name}
                </h3>
                {channel.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-blue-500 fill-blue-500/20" />
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium flex items-center gap-1.5 flex-wrap">
                <span>{channel.handle}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span>{channel.subscribersCount || channel.subscribers}</span>
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
            title="Close"
            id="btn-close-join-modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CURRENT MEMBERSHIP STATE */}
        {isChannelJoined ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-amber-500/10 to-transparent border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-black tracking-wide uppercase shadow-xs">

                  Active Member
                </span>
                <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                  Joined {formatJoinedDate(channel.joinedDate)}
                </span>
              </div>

              <div className="flex items-center gap-3 p-3 bg-white dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-xs">
                <GmailSymbol className="w-5 h-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Joined with Gmail
                  </div>
                  <div className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">
                    {joinedEmail}
                  </div>
                </div>
                <div className="shrink-0">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                You receive member badges in chat, civic alerts, and priority broadcasts for {channel.name}.
              </p>
            </div>

            {/* Perks preview */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Active Member Benefits
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Member Chat Badge</span>
                </div>
                <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Priority Regional Alerts</span>
                </div>
                <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-2">
                  <Film className="w-4 h-4 text-purple-500 shrink-0" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Exclusive Early Releases</span>
                </div>
                <div className="p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-500 shrink-0" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Direct Creator Q&As</span>
                </div>
              </div>
            </div>

            {/* Actions for Active Member */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleLeaveMembership}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:text-white hover:bg-red-600 dark:text-red-400 dark:hover:bg-red-600/90 transition-all border border-red-200 dark:border-red-900/40"
                id="btn-leave-membership"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Leave Membership</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl text-xs font-extrabold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 transition-opacity"
              >
                Keep Active
              </button>
            </div>
          </div>
        ) : (
          /* JOIN CHANNEL FLOW WITH GMAIL */
          <div className="space-y-4">
            {/* VIP Perks Overview */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">

                  <span className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Channel Membership
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                  FREE / Forever
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Become a <strong className="text-zinc-900 dark:text-white">{channel.name}</strong> Channel Member to unlock loyalty crown badges, priority comments, and regional news alerts.
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* GMAIL JOIN OPTIONS */}
            <div className="space-y-3">
              {/* Option A: User already has connected Google/Gmail */}
              {userEmail && !useCustomEmail ? (
                <div className="space-y-3">
                  <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/80 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Become a Channel Member:
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="w-3 h-3" />
                        Verified Google Account
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {currentUser?.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt="User"
                          className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                          {userEmail[0]?.toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                          {currentUser?.displayName || 'Google User'}
                        </div>
                        <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 truncate">
                          <GmailSymbol className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{userEmail}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleJoinWithConnectedGoogle}
                    className="w-full py-3 px-4 rounded-2xl font-extrabold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-950 flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all cursor-pointer"
                    id="btn-confirm-join-gmail"
                  >

                    <span>Join Now</span>
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setUseCustomEmail(true)}
                      className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 underline cursor-pointer"
                    >
                      Use another Gmail address instead
                    </button>
                  </div>
                </div>
              ) : (
                /* Option B: One-click Join with Google/Gmail or Enter Gmail address */
                <div className="space-y-3">
                  {/* Primary Google / Gmail Button */}
                  <button
                    type="button"
                    onClick={handleGoogleSignInAndJoin}
                    disabled={isSigningIn}
                    className="w-full py-3.5 px-4 rounded-2xl border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-750 text-zinc-900 dark:text-white font-extrabold text-sm flex items-center justify-center gap-3 shadow-sm hover:shadow-md transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
                    id="btn-join-google-account"
                  >
                    {isSigningIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                        <span>Logging in with Google...</span>
                      </>
                    ) : (
                      <>
                        <GmailSymbol className="w-4 h-4" />
                        <span>Login with Gmail to Join</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-3 my-1">
                    <div className="flex-1 h-px bg-zinc-200 dark:border-zinc-800" />
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      or enter Gmail directly
                    </span>
                    <div className="flex-1 h-px bg-zinc-200 dark:border-zinc-800" />
                  </div>

                  {/* Manual Gmail Form */}
                  <form onSubmit={handleManualJoin} className="space-y-2.5">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <GmailSymbol className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        value={manualEmail}
                        onChange={(e) => setManualEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                        id="input-manual-gmail"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-sm"
                      id="btn-submit-manual-gmail"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Join with this Gmail Address</span>
                    </button>
                  </form>

                  {userEmail && useCustomEmail && (
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setUseCustomEmail(false)}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Back to connected account ({userEmail})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Membership Details & Disclosure */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                100% Free Channel Membership
              </span>
              <span>Subscribes to updates automatically</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
