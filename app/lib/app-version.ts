export function getAppVersion() {
  return process.env.VERCEL_GIT_COMMIT_SHA
    || process.env.CF_PAGES_COMMIT_SHA
    || process.env.COMMIT_SHA
    || process.env.VERCEL_DEPLOYMENT_ID
    || process.env.VERCEL_URL
    || "local";
}
