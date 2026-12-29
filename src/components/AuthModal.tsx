import React, { useState, useEffect } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  FileText,
  Shield,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import {
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  resetPasswordWithEmail,
} from '../lib/firebase';
import { GoogleGSymbol } from './JoinWithGmailModal';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
  onSuccess?: (user: any) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // User requested controls
  const [savePassword, setSavePassword] = useState<boolean>(() => {
    try {
      return localStorage.getItem('videx_save_password') !== 'false';
    } catch {
      return true;
    }
  });
  const [acceptTerms, setAcceptTerms] = useState<boolean>(false);
  const [acceptGoogleTerms, setAcceptGoogleTerms] = useState<boolean>(false);
  const [viewLegalDoc, setViewLegalDoc] = useState<'terms' | 'privacy' | null>(null);

  // Sync initialMode when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setSuccessMessage(null);
      setViewLegalDoc(null);

      // Pre-fill remembered email & password if savePassword was ticked previously
      try {
        const savedEmail = localStorage.getItem('videx_saved_auth_email');
        const savedPwd = localStorage.getItem('videx_saved_auth_pwd');
        if (savedEmail && !email) {
          setEmail(savedEmail);
        }
        if (savedPwd && !password) {
          setPassword(savedPwd);
        }
      } catch {}
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const persistAuthCredentials = (userEmail: string, userPassword?: string) => {
    try {
      if (savePassword) {
        localStorage.setItem('videx_save_password', 'true');
        localStorage.setItem('videx_saved_auth_email', userEmail.trim());
        if (userPassword) {
          localStorage.setItem('videx_saved_auth_pwd', userPassword);
        }
      } else {
        localStorage.removeItem('videx_saved_auth_email');
        localStorage.removeItem('videx_saved_auth_pwd');
        localStorage.setItem('videx_save_password', 'false');
      }
    } catch {}
  };

  const handleForgotPassword = async () => {
    setError(null);
    setSuccessMessage(null);

    const targetEmail = email.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setError('Please enter your email above to receive a password reset link.');
      return;
    }

    setIsResetting(true);
    try {
      await resetPasswordWithEmail(targetEmail);
      setSuccessMessage(`Password reset link sent to ${targetEmail}. Please check your inbox or spam folder.`);
    } catch (err: any) {
      console.error('Password reset error:', err);
      if (err.code === 'auth/user-not-found') {
        setError('No registered account was found with this email address.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please provide a valid email format.');
      } else {
        setError(err.message || 'Failed to send password reset email. Please try again.');
      }
    } finally {
      setIsResetting(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!acceptGoogleTerms) {
      setError('Please accept the Terms and privacy policy to continue with Google.');
      return;
    }

    setIsGoogleLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        const defaultEmail = user.email || 'gvksign@gmail.com';
        const defaultName = user.displayName || 'Geddada Vijaykumar';
        localStorage.setItem('videx_user_profile_name', defaultName);
        localStorage.setItem('videx_user_name', defaultName);
        if (user.photoURL) {
          localStorage.setItem('videx_user_profile_avatar', user.photoURL);
          localStorage.setItem('videx_user_avatar', user.photoURL);
        }
        persistAuthCredentials(defaultEmail);
        localStorage.setItem('videx_user_profile_email', defaultEmail);
        localStorage.setItem('videx_user_email', defaultEmail);
        localStorage.setItem('videx_user_gmail', defaultEmail);
        window.dispatchEvent(new Event('videx_user_profile_updated'));
        setSuccessMessage(`Welcome, ${defaultName}!`);
        setTimeout(() => {
          onSuccess?.(user);
          onClose();
        }, 600);
      }
    } catch (err: any) {
      console.warn('Google Auth Error:', err);
      setError(err.message || 'Browser sign-in popup was blocked or failed. Please use Email/Password sign-in or check browser permissions.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Only validate Terms and Privacy Policy on Sign Up
    if (mode === 'signup' && !acceptTerms) {
      setError('Please tick and accept the Terms and privacy policy to continue.');
      return;
    }

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const user = await signUpWithEmail(email.trim(), password, displayName.trim() || undefined);
        if (displayName.trim()) {
          try {
            localStorage.setItem('videx_user_profile_name', displayName.trim());
          } catch {}
        }
        setSuccessMessage('Account created successfully! Welcome to Videx News.');
        setTimeout(() => {
          onSuccess?.(user);
          onClose();
        }, 700);
      } else {
        const user = await signInWithEmail(email.trim(), password);
        persistAuthCredentials(email, password);
        setSuccessMessage('Signed in successfully! Welcome to Videx News.');
        setTimeout(() => {
          onSuccess?.(user);
          onClose();
        }, 700);
      }
    } catch (err: any) {
      console.error('Auth submit error:', err);
      let msg = err.message || 'Authentication failed.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Try signing in instead.';
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please check your credentials.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'The password is too weak. Please use at least 6 characters.';
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-all text-zinc-900 dark:text-zinc-100 max-h-[95vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Title and Close Button */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#00008B] dark:bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-950/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white leading-tight">
                {mode === 'signup' ? 'Create an Account' : 'Welcome to Videx News'}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {mode === 'signup' ? 'Join Videx to stream, upload & subscribe' : 'Sign in to access your channels, stream & news'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
            id="btn-auth-modal-close"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="px-6 pt-2 shrink-0">
          <div className="flex rounded-xl bg-zinc-100 dark:bg-zinc-800/80 p-1 border border-zinc-200/80 dark:border-zinc-700/80">
            <button
              type="button"
              id="tab-auth-signin"
              onClick={() => {
                setMode('signin');
                setError(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              id="tab-auth-signup"
              onClick={() => {
                setMode('signup');
                setError(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#00008B] dark:bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Sign Up</span>
            </button>
          </div>
        </div>

        {/* Content Body - Scrollable */}
        <div className="p-6 pt-3 space-y-3.5 overflow-y-auto">
          {/* Quick 1-Click Google Auth - Exclusively on Sign In, disconnected from Sign Up */}
          {mode === 'signin' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isGoogleLoading || isLoading}
                id="btn-auth-google"
                className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 hover:border-[#00008B] dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 text-zinc-800 dark:text-zinc-100 rounded-2xl font-bold text-sm transition-all shadow-xs cursor-pointer disabled:opacity-60"
              >
                {isGoogleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                ) : (
                  <GoogleGSymbol className="w-4 h-4" />
                )}
                <span>Sign in with Google</span>
              </button>

              {/* Accept buttons to Google Sign In */}
              <div className="flex items-center gap-2 px-1">
                <input
                  type="checkbox"
                  id="chk-google-accept-terms"
                  checked={acceptGoogleTerms}
                  onChange={(e) => setAcceptGoogleTerms(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 cursor-pointer accent-blue-600 shrink-0"
                />
                <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-snug">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">Accept: </span>
                  <button
                    type="button"
                    id="btn-google-accept-terms"
                    onClick={() => setViewLegalDoc('terms')}
                    className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer px-1 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                  >
                    Terms
                  </button>
                  <span>, and </span>
                  <button
                    type="button"
                    id="btn-google-accept-privacy"
                    onClick={() => setViewLegalDoc('privacy')}
                    className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer px-1 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                  >
                    privacy policy
                  </button>
                  <span>.</span>
                </div>
              </div>

              {/* Separator Divider */}
              <div className="relative flex items-center justify-center my-1 pt-1">
                <div className="border-t border-zinc-200 dark:border-zinc-700 w-full" />
                <span className="bg-white dark:bg-zinc-900 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 shrink-0">
                  Or with email & password
                </span>
                <div className="border-t border-zinc-200 dark:border-zinc-700 w-full" />
              </div>
            </div>
          )}

          {/* Error & Success Alerts */}
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Full Name / Display Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. West Godavari"
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 font-medium transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  autoComplete="username"
                  className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 font-medium transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Password
                </label>
                {mode === 'signup' && (
                  <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                    Min. 6 characters
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'signup' ? "new-password" : (savePassword ? "current-password" : "off")}
                  className="w-full px-3 pr-10 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 font-medium transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 font-medium transition-all"
                  />
                </div>
              </div>
            )}

            {/* Save password & Forget password row (strictly on Sign In page only) */}
            {mode === 'signin' && (
              <div className="flex items-center justify-between pt-0.5">
                <label 
                  htmlFor="chk-save-password" 
                  className="flex items-center gap-2 cursor-pointer select-none group"
                >
                  <input
                    type="checkbox"
                    id="chk-save-password"
                    checked={savePassword}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setSavePassword(checked);
                      try {
                        localStorage.setItem('videx_save_password', String(checked));
                        if (!checked) {
                          localStorage.removeItem('videx_saved_auth_email');
                          localStorage.removeItem('videx_saved_auth_pwd');
                        }
                      } catch {}
                    }}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 cursor-pointer accent-blue-600"
                  />
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                    Save password
                  </span>
                </label>

                <button
                  type="button"
                  id="btn-forget-password"
                  onClick={handleForgotPassword}
                  disabled={isResetting}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {isResetting ? 'Sending link...' : 'Forget password?'}
                </button>
              </div>
            )}

            {/* Accept: Terms, and privacy policy buttons (Sign Up only) */}
            {mode === 'signup' && (
              <div className="pt-2 pb-1 border-t border-zinc-100 dark:border-zinc-800/80">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="chk-accept-terms"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 focus:ring-blue-500 border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 cursor-pointer accent-blue-600 shrink-0"
                  />
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-snug">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">Accept: </span>
                    <button
                      type="button"
                      id="btn-accept-terms"
                      onClick={() => setViewLegalDoc('terms')}
                      className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer px-1 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                    >
                      Terms
                    </button>
                    <span>, and </span>
                    <button
                      type="button"
                      id="btn-accept-privacy"
                      onClick={() => setViewLegalDoc('privacy')}
                      className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer px-1 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                    >
                      privacy policy
                    </button>
                    <span>.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              id="btn-auth-submit"
              className="w-full mt-2 py-3 px-4 bg-[#00008B] hover:bg-blue-950 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-blue-950/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : mode === 'signup' ? (
                <UserPlus className="w-4 h-4" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{mode === 'signup' ? 'Create Account (Sign Up)' : 'Sign In'}</span>
            </button>
          </form>

          {/* Switch Prompt */}
          <div className="pt-1 text-center text-xs text-zinc-500 dark:text-zinc-400">
            {mode === 'signup' ? (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                    setSuccessMessage(null);
                  }}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            ) : (
              <p>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                    setSuccessMessage(null);
                  }}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Sign Up
                </button>
              </p>
            )}
          </div>

          {/* Trust badge */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Secured with Firebase Authentication</span>
          </div>
        </div>

        {/* In-Modal Viewer for Terms and Privacy Policy */}
        {viewLegalDoc && (
          <div className="absolute inset-0 z-20 bg-white dark:bg-zinc-900 flex flex-col animate-in fade-in duration-150">
            {/* Modal Sub-Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewLegalDoc(null)}
                  className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Back to Sign In"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {viewLegalDoc === 'terms' ? (
                    <FileText className="w-4 h-4 text-blue-600" />
                  ) : (
                    <Shield className="w-4 h-4 text-emerald-600" />
                  )}
                  <h4 className="font-bold text-sm text-zinc-900 dark:text-white">
                    {viewLegalDoc === 'terms' ? 'Terms of Service' : 'Privacy Policy & Data Safety'}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewLegalDoc(null)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Content - Scrollable */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed flex-1">
              {viewLegalDoc === 'terms' ? (
                <>
                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-900 dark:text-blue-200 font-semibold text-xs">
                    Please read our Terms of Service before using Videx News. By signing in, you agree to these conditions.
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      1. Acceptance of Terms
                    </h5>
                    <p>
                      By accessing, signing in to, or utilizing Videx News, you acknowledge that you have read, understood, and agree to be legally bound by these terms. If you do not agree, please refrain from signing in.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      2. User Accounts & Security
                    </h5>
                    <p>
                      You are responsible for maintaining the confidentiality of your credentials. You agree to notify us immediately of any unauthorized use of your account.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      3. Content Guidelines & Journalism Standards
                    </h5>
                    <p>
                      Videx News enforces factual integrity. Users must not publish defamatory, unlawful, violent, or deceptive news stories. Violations may result in account termination.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      4. Intellectual Property
                    </h5>
                    <p>
                      You retain ownership of original news stories and media you create. By publishing on Videx News, you grant the platform a worldwide license to stream and broadcast your verified contributions.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200 font-semibold text-xs">
                    Your privacy and data safety are fundamental to Videx News. Review how we protect your personal information.
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      1. Information We Collect
                    </h5>
                    <p>
                      We collect basic authentication details (email, display name, and avatar) necessary to provide your personalized news feed, subscriptions, and channel broadcasts.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      2. How Your Data Is Protected
                    </h5>
                    <p>
                      All authentication is secured via Google Firebase Authentication with industry-standard encryption in transit and at rest. Passwords are never stored in plaintext.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      3. Third-Party Sharing
                    </h5>
                    <p>
                      We never sell or rent your personal information to third parties or advertising networks. Contact imports are strictly used for direct invitations with your explicit consent.
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-zinc-900 dark:text-white text-sm mb-1">
                      4. Your Privacy Rights & Controls
                    </h5>
                    <p>
                      You may request deletion of your account and personal data at any time through account settings or by contacting our safety team.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Document Action Footer */}
            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 bg-zinc-50 dark:bg-zinc-800/50 shrink-0">
              <button
                type="button"
                onClick={() => setViewLegalDoc(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer"
              >
                Back to Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAcceptTerms(true);
                  setAcceptGoogleTerms(true);
                  setViewLegalDoc(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Accept & Continue</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
