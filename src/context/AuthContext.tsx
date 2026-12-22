import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import {
  detectedSecretKeyInEnv,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import { checkIsAdminUser } from '../services/cmsService';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  emailVerified: boolean;
}

interface AuthContextValue {
  authReady: boolean;
  configured: boolean;
  user: AuthenticatedUser | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeSupabaseUser(raw: User | null | undefined): AuthenticatedUser | null {
  if (!raw) return null;
  const emailVerified = Boolean(
    raw.email_confirmed_at || raw.app_metadata?.provider === 'google'
  );
  return {
    id: raw.id,
    email: raw.email ?? null,
    emailVerified,
  };
}

function readOAuthErrorFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const queryParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = hashRaw.includes('=') ? new URLSearchParams(hashRaw) : null;

  const message =
    queryParams.get('error_description') ||
    queryParams.get('error') ||
    hashParams?.get('error_description') ||
    hashParams?.get('error') ||
    null;

  return message ? decodeURIComponent(message.replace(/\+/g, ' ')) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(() => {
    if (detectedSecretKeyInEnv) {
      return 'Refusing to start Supabase with a secret/service_role key. Replace it with your Publishable (anon) key.';
    }
    return readOAuthErrorFromUrl();
  });

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setCheckingAdmin(false);
      setUser(null);
      setIsAdmin(false);
      return;
    }

    let cancelled = false;

    const evaluateUser = (rawUser: User | null | undefined) => {
      const normalized = normalizeSupabaseUser(rawUser);
      if (cancelled) return;
      setUser(normalized);

      if (!normalized) {
        setIsAdmin(false);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      void checkIsAdminUser(normalized.id, normalized.email, normalized.emailVerified)
        .then((allowed) => {
          if (!cancelled) setIsAdmin(allowed);
        })
        .catch(() => {
          if (!cancelled) setIsAdmin(false);
        })
        .finally(() => {
          if (!cancelled) {
            setCheckingAdmin(false);
            setAuthReady(true);
          }
        });
    };

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error && !cancelled) {
          setAuthError(error.message);
        }
        evaluateUser(data.session?.user ?? null);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setAuthError(err instanceof Error ? err.message : 'Unable to read auth session.');
          setAuthReady(true);
        }
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && typeof window !== 'undefined') {
        const hasAuthParams =
          window.location.search.includes('code=') ||
          window.location.hash.includes('access_token=');
        if (hasAuthParams) {
          window.history.replaceState({}, '', `${window.location.pathname}#admin`);
        }
      }
      evaluateUser(session?.user ?? null);
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    if (!supabase) {
      setAuthError(
        detectedSecretKeyInEnv
          ? 'Refusing to use a secret/service_role key. Use your Supabase Publishable (anon) key.'
          : 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) first.'
      );
      return;
    }

    try {
      const redirectTo = `${window.location.origin}/#admin`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });
      if (error) {
        setAuthError(error.message);
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to initiate Google sign-in via Supabase.'
      );
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(error.message);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      configured: isSupabaseConfigured,
      user,
      isAdmin,
      checkingAdmin,
      authError,
      signInWithGoogle,
      signOutUser,
      clearAuthError,
    }),
    [authReady, user, isAdmin, checkingAdmin, authError, signInWithGoogle, signOutUser, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
