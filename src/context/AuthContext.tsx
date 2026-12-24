import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  decodeJwtRole,
  detectedSecretKeyInEnv,
  isSupabaseConfigured,
  PRIMARY_OWNER_EMAIL,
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
  signingIn: boolean;
  authError: string | null;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeSupabaseUser(raw: User | null | undefined): AuthenticatedUser | null {
  if (!raw) return null;
  return {
    id: raw.id,
    email: raw.email ?? null,
    emailVerified: Boolean(raw.email_confirmed_at),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(() => {
    if (detectedSecretKeyInEnv) {
      return 'Refusing to start Supabase with a secret/service_role key. Replace it with your Publishable (anon) key.';
    }
    return null;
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

    const evaluateSession = (source: string, session: Session | null | undefined) => {
      const hasToken = Boolean(session?.access_token);
      const normalized = hasToken ? normalizeSupabaseUser(session?.user) : null;
      console.info('[TAWARLI Auth]', {
        source,
        userId: session?.user?.id ?? null,
        hasAccessToken: hasToken,
        jwtRole: hasToken ? decodeJwtRole(session?.access_token) : 'none',
        emailConfirmed: Boolean(session?.user?.email_confirmed_at),
      });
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
        evaluateSession('getSession', data.session);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setAuthError(err instanceof Error ? err.message : 'Unable to read auth session.');
          setAuthReady(true);
        }
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      evaluateSession(`onAuthStateChange:${event}`, session);
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    setAuthError(null);

    if (!supabase) {
      setAuthError(
        detectedSecretKeyInEnv
          ? 'Refusing to use a secret/service_role key. Use your Supabase Publishable (anon) key.'
          : 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) first.'
      );
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    if (normalizedEmail !== PRIMARY_OWNER_EMAIL) {
      setAuthError('Access is restricted to the authorized TAWARLI owner account.');
      return;
    }

    setSigningIn(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        const lower = error.message.toLowerCase();
        if (lower.includes('invalid login credentials')) {
          setAuthError('Invalid email or password. Please try again.');
        } else if (lower.includes('email not confirmed')) {
          setAuthError(
            'Your email address has not been confirmed yet in Supabase Authentication → Users.'
          );
        } else {
          setAuthError(error.message);
        }
        return;
      }

      console.info('[TAWARLI Auth] signInWithPassword result', {
        userId: data.user?.id ?? null,
        hasSession: Boolean(data.session),
        hasAccessToken: Boolean(data.session?.access_token),
        jwtRole: data.session?.access_token ? decodeJwtRole(data.session.access_token) : 'none',
        emailConfirmed: Boolean(data.user?.email_confirmed_at),
      });

      if (!data.session?.access_token) {
        setAuthError(
          'Sign-in did not establish an active Supabase session token. Please try again.'
        );
        return;
      }

      if (!data.user?.email_confirmed_at) {
        await supabase.auth.signOut();
        setAuthError(
          'Your email address must be confirmed in Supabase before accessing the admin dashboard.'
        );
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setSigningIn(false);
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
      signingIn,
      authError,
      signInWithPassword,
      signOutUser,
      clearAuthError,
    }),
    [
      authReady,
      user,
      isAdmin,
      checkingAdmin,
      signingIn,
      authError,
      signInWithPassword,
      signOutUser,
      clearAuthError,
    ]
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
