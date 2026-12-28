const developmentProject = 'qusdzolrzfbudwzenasy';

// Shared by Next configuration at build time and the server reader at runtime.
/** @param {Record<string, string | undefined>} env */
export function catalogConfig(env) {
  const source = env.CONTENT_SOURCE ?? 'static';
  if (source === 'static') return null;
  if (source !== 'supabase') throw new Error('CONTENT_SOURCE must be static or supabase');
  // The develop branch is classified as Production by the development Vercel project.
  const ref = env.SUPABASE_DEV_PROJECT_REF;
  if (env.CATALOG_TARGET !== 'development' || ref !== developmentProject) {
    throw new Error('Set CATALOG_TARGET=development and the approved SUPABASE_DEV_PROJECT_REF');
  }
  if (env.VERCEL_GIT_COMMIT_REF && !['develop', 'feature/supabase-integration', 'feature/admin-authentication', 'feature/admin-layout', 'feature/admin-media-library'].includes(env.VERCEL_GIT_COMMIT_REF)) {
    throw new Error('Development catalog is disabled on this branch');
  }
  const origin = env.SUPABASE_URL;
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  if (origin !== `https://${ref}.supabase.co`) {
    throw new Error('SUPABASE_URL must match the development project reference');
  }
  if (!key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('SUPABASE_PUBLISHABLE_KEY must be a publishable key');
  }
  return {origin, key};
}
