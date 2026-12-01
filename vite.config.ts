import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig(({ mode }) => {
  // Mount the app under a sub-path, e.g. BASE_PATH=/preview -> "/preview/".
  // Vite prefixes asset URLs with it and TanStack Start derives the router
  // basepath from it. .env files aren't in process.env yet when this config
  // runs, so read them via loadEnv (real env vars still take precedence).
  const { BASE_PATH, PORT } = loadEnv(mode, process.cwd(), '')
  const base = BASE_PATH ? `/${BASE_PATH.replace(/^\/+|\/+$/g, '')}/` : '/'

  // A non-root base means we're being served through the Spaceship preview
  // proxy, which reaches this server from another host over an HTTP-only route.
  const isProxiedPreview = base !== '/'

  return {
    base,
    server: {
      // Bind all interfaces: the proxy connects to the instance's private IP,
      // so a loopback-only listener is unreachable.
      host: true,
      port: Number(PORT) || 48081,
      // Fail loudly rather than drifting to another port the proxy then has to
      // rediscover.
      strictPort: true,
      allowedHosts: true,
      // The preview proxy has no WebSocket upgrade path, so the HMR client
      // can never connect — disable it instead of letting it retry forever.
      hmr: !isProxiedPreview,
    },
    preview: {
      // `vite preview` keeps its own allow-list.
      allowedHosts: true,
    },
    resolve: { tsconfigPaths: true },
    plugins: [
      devtools(),
      nitro({
        // The built server must serve assets and routes under the same prefix
        // Vite bakes into asset URLs, otherwise they 404.
        baseURL: base,
        rollupConfig: { external: [/^@sentry\//] },
        // Amplify Hosting compute runtime (used by the aws_amplify preset)
        awsAmplify: { runtime: 'nodejs22.x' },
      }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
    ],
  }
})

export default config
