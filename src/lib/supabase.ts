import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_STORAGE_BUCKET = 'tawarli-media';
export const PRIMARY_OWNER_EMAIL = 'sohaibgourayi@gmail.com';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawPublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
const rawPublicKey = rawPublishableKey || rawAnonKey;

function isValidSupabaseUrl(value: string): boolean {
  if (!value || value.includes('YOUR_PROJECT_REF')) return false;
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === 'https:' ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

function isServiceRoleJwt(value: string): boolean {
  const parts = value.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64)) as { role?: unknown };
    return decoded.role === 'service_role';
  } catch {
    return false;
  }
}

function isValidSupabasePublicKey(value: string): boolean {
  if (!value || value.length < 20) return false;
  if (value.includes('YOUR_SUPABASE_')) return false;
  if (value.startsWith('sb_secret_')) return false;
  if (isServiceRoleJwt(value)) return false;
  return true;
}

export const detectedSecretKeyInEnv =
  Boolean(rawPublicKey) &&
  (rawPublicKey.startsWith('sb_secret_') || isServiceRoleJwt(rawPublicKey));

export const isSupabaseConfigured =
  isValidSupabaseUrl(rawUrl) && isValidSupabasePublicKey(rawPublicKey);
export const supabaseProjectUrl = isSupabaseConfigured ? rawUrl : '';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawPublicKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabaseClient(): SupabaseClient {
  if (detectedSecretKeyInEnv) {
    throw new Error(
      'Refusing to initialize Supabase with a secret/service_role key in the browser. Use your Publishable (anon) key instead.'
    );
  }
  if (!supabase) {
    throw new Error(
      'Supabase is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY), then restart the app.'
    );
  }
  return supabase;
}

export function extractSupabaseProjectRef(url: string): string {
  if (!url) return 'Not configured';
  try {
    const host = new URL(url).hostname;
    return host.split('.')[0] || host;
  } catch {
    return 'Invalid URL';
  }
}
