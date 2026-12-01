/**
 * Prefixes a root-relative path (e.g. `/favicon.ico`) with the app's base path
 * (BASE_PATH in vite.config.ts). Only needed for files in `public/` and other
 * non-router URLs: imported assets (`import logo from '#/assets/logo.svg'`)
 * and router `<Link>`s/navigation already include the base path. The
 * `npm run lint` rule in eslint.config.js flags paths that skip it.
 */
export const withBase = (path: string): string =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`
