// Shared by Next configuration at build time and the server reader at runtime.
/** @param {Record<string, string | undefined>} env */
export function catalogConfig(env) {
  const source = env.CONTENT_SOURCE ?? 'static';
  if (source === 'static') return null;
  if (source !== 'supabase') throw new Error('CONTENT_SOURCE must be static or supabase');
  if (env.VERCEL_ENV === 'production') {
    throw new Error('The development catalog is disabled in Vercel Production');
  }
  const origin = env.SUPABASE_URL;
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  if (!origin || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(origin)) {
    throw new Error('SUPABASE_URL must be a hosted Supabase project origin');
  }
  if (!key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('SUPABASE_PUBLISHABLE_KEY must be a publishable key');
  }
  return {origin, key};
}
