import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TawarliLogo } from '../TawarliLogo';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export function AdminLogin({ onBackToSite }: AdminLoginProps) {
  const {
    authReady,
    configured,
    user,
    isAdmin,
    checkingAdmin,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const isUnauthorizedUser = authReady && !checkingAdmin && user && !isAdmin;

  return (
    <div className="min-h-screen bg-[#030712] text-white flex flex-col items-center justify-center p-5 relative overflow-x-clip">
      <div className="pointer-events-none fixed inset-0 tawarli-grid-bg opacity-35" aria-hidden="true" />
      <div
        className="pointer-events-none fixed top-1/4 left-1/2 -translate-x-1/2 w-[640px] h-[360px] rounded-full bg-[#087BFF]/16 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#061225]/92 border border-[#00D5FF]/25 p-7 sm:p-9 shadow-[0_32px_80px_-24px_rgba(8,123,255,0.45)] backdrop-blur-xl">
        <div className="flex flex-col items-center text-center mb-7">
          <TawarliLogo />
          <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#00D5FF]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Private Admin Portal</span>
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white tracking-tight">
            {isUnauthorizedUser ? 'Access Restricted' : 'Sign In to Manage TAWARLI'}
          </h1>
          <p className="mt-2 text-sm text-[#A8B5C7] leading-relaxed">
            {isUnauthorizedUser
              ? 'Your signed-in Google account is not authorized as an administrator for this website.'
              : 'Authenticate with your authorized Google account via Supabase Auth. Permissions are enforced server-side by PostgreSQL Row Level Security (RLS).'}
          </p>
        </div>

        {!configured && (
          <div className="mb-5 p-4 rounded-xl bg-amber-500/10 border border-amber-400/35 text-xs text-amber-100 leading-relaxed space-y-1.5">
            <p className="font-semibold text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Supabase connection not configured yet</span>
            </p>
            <p>
              Add <code className="font-mono text-white">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-white">VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
              (or legacy <code className="font-mono text-white">VITE_SUPABASE_ANON_KEY</code>) to
              your environment variables. See{' '}
              <code className="font-mono text-white">SUPABASE_SETUP.md</code> for where to find them
              in Supabase Dashboard.
            </p>
          </div>
        )}

        {!authReady || checkingAdmin ? (
          <div className="py-8 flex flex-col items-center gap-3 text-sm text-[#A8B5C7]">
            <Loader2 className="w-6 h-6 text-[#00D5FF] animate-spin" />
            <span>Verifying session with Supabase Auth...</span>
          </div>
        ) : isUnauthorizedUser ? (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-400/35 text-xs sm:text-sm text-red-100 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-semibold text-white">Unauthorized account</p>
                <p className="mt-1 text-red-100/90 break-all">{user?.email || 'Unknown email'}</p>
                {user && !user.emailVerified && (
                  <p className="mt-1.5 text-xs text-amber-200">
                    Your email address is not verified. Verified email is strictly required.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void signOutUser()}
              className="tawarli-btn-secondary w-full min-h-[46px] px-5 py-2.5 text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out & Switch Account</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-500/10 border border-red-400/35 text-xs text-red-100 flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={!configured}
              onClick={() => void signInWithGoogle()}
              className="tawarli-btn-primary w-full min-h-[48px] px-5 py-3 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#ffffff"
                  d="M21.8 12.23c0-.68-.06-1.36-.18-2.02H12v3.83h5.5a4.71 4.71 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.46Z"
                />
                <path
                  fill="#d7efff"
                  d="M12 22c2.75 0 5.06-.91 6.75-2.46l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.66 0-4.91-1.79-5.71-4.2H2.88v2.64A10 10 0 0 0 12 22Z"
                />
                <path
                  fill="#b5e3ff"
                  d="M6.29 13.76a6 6 0 0 1 0-3.52V7.6H2.88a10 10 0 0 0 0 8.8l3.41-2.64Z"
                />
                <path
                  fill="#ffffff"
                  d="M12 6.04c1.5 0 2.84.52 3.9 1.52l2.92-2.92C17.05 2.98 14.75 2 12 2a10 10 0 0 0-9.12 5.6l3.41 2.64C7.09 7.83 9.34 6.04 12 6.04Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <p className="text-[11px] text-center text-[#A8B5C7]/80 leading-relaxed">
              No passwords or service role keys are stored in frontend code. Only verified administrator accounts can access or modify CMS data.
            </p>
          </div>
        )}

        <div className="mt-7 pt-5 border-t border-white/[0.08] flex justify-center">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A8B5C7] hover:text-[#00D5FF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </button>
        </div>
      </div>
    </div>
  );
}
