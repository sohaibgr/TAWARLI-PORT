import { type FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PRIMARY_OWNER_EMAIL } from '../../lib/supabase';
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
    signingIn,
    authError,
    signInWithPassword,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const [email, setEmail] = useState(PRIMARY_OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const isUnauthorizedUser = authReady && !checkingAdmin && user && !isAdmin;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void signInWithPassword(email, password);
  };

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
              ? 'This account is not authorized to access the TAWARLI Admin Dashboard.'
              : 'Sign in with your verified owner email and password via Supabase Auth. Permissions are enforced server-side by PostgreSQL Row Level Security (RLS).'}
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
              <code className="font-mono text-white">SUPABASE_SETUP.md</code> for setup steps.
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
                    Your email address is not confirmed. Confirmed email is strictly required.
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
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-500/10 border border-red-400/35 text-xs text-red-100 flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-medium text-[#A8B5C7]">
                Owner Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A8B5C7] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  dir="ltr"
                  disabled={!configured || signingIn}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (authError) clearAuthError();
                  }}
                  placeholder={PRIMARY_OWNER_EMAIL}
                  className="w-full min-h-[46px] ps-10 pe-3.5 py-2.5 rounded-lg bg-[#030712]/85 border border-white/[0.14] text-sm text-white placeholder:text-[#A8B5C7]/45 transition-colors focus:outline-none focus:border-[#00D5FF]/70 focus:ring-2 focus:ring-[#00D5FF]/25 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#A8B5C7]">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A8B5C7] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  dir="ltr"
                  disabled={!configured || signingIn}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) clearAuthError();
                  }}
                  placeholder="Enter your password"
                  className="w-full min-h-[46px] ps-10 pe-11 py-2.5 rounded-lg bg-[#030712]/85 border border-white/[0.14] text-sm text-white placeholder:text-[#A8B5C7]/45 transition-colors focus:outline-none focus:border-[#00D5FF]/70 focus:ring-2 focus:ring-[#00D5FF]/25 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={!configured || signingIn}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-[#A8B5C7] hover:text-[#00D5FF] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!configured || signingIn}
              className="tawarli-btn-primary w-full min-h-[48px] px-5 py-3 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {signingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-[#A8B5C7]/80 leading-relaxed pt-1">
              Public sign-ups are disabled. No passwords or service role keys are stored in frontend code.
            </p>
          </form>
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
