import type { NextConfig } from 'next';
import path from 'node:path';
import withBundleAnalyzer from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs';
import createNextIntlPlugin from 'next-intl/plugin';
import './src/libs/Env';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Define the base Next.js configuration
const baseConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Fix for Vercel deployment
  serverExternalPackages: [],
  // Ensure proper build output for Vercel
  trailingSlash: false,
  // Enable standalone output for Docker
  output: 'standalone',
  // E2E runs its own dev server with a separate build dir so it does not collide with a running `pnpm dev`.
  distDir: process.env.E2E_DIST_DIR || '.next',
  // Fix ENOENT error when copying traced files in Docker
  outputFileTracingRoot: path.join(__dirname, './'),
  outputFileTracingIncludes: {
    '/**': ['./.next/server/app/**/*_client-reference-manifest.js'],
    // Docs pages read their Markdown from disk at request time, which file tracing cannot see. Ship it in the standalone build.
    '/docs/**': ['./src/content/docs/**/*'],
  },
  // Configure external image domains
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      // Auth0 gives password logins a Gravatar picture (falling back to its own default avatar).
      {
        protocol: 'https',
        hostname: 's.gravatar.com',
        port: '',
        pathname: '/avatar/**',
      },
    ],
  },
};

let configWithPlugins = withNextIntl(baseConfig);

// Conditionally enable bundle analysis
if (process.env.ANALYZE === 'true') {
  configWithPlugins = withBundleAnalyzer()(configWithPlugins);
}

// Conditionally enable Sentry configuration.
// Gated on the positive switch, not on an inverted disable flag: the previous
// `!process.env.NEXT_PUBLIC_SENTRY_DISABLED` check meant `=false` and `=0` both
// disabled capture. Inlined rather than imported from @/libs/sentry-config
// because the path alias does not resolve in the next.config build context.
if (process.env.NEXT_PUBLIC_SENTRY_ENABLED === 'true') {
  configWithPlugins = withSentryConfig(configWithPlugins, {
    // For all available options, see:
    // https://www.npmjs.com/package/@sentry/webpack-plugin#options
    org: process.env.SENTRY_ORGANIZATION,
    project: process.env.SENTRY_PROJECT,

    // Auth tokens can be obtained from https://sentry.io/orgredirect/organizations/:orgslug/settings/auth-tokens/
    authToken: process.env.SENTRY_AUTH_TOKEN,

    // Only print logs for uploading source maps in CI
    silent: !process.env.CI,

    // For all available options, see:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    widenClientFileUpload: true,

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    reactComponentAnnotation: {
      enabled: true,
    },

    // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
    // This can increase your server load as well as your hosting bill.
    // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
    // side errors will fail.
    tunnelRoute: '/monitoring',

    // Automatically tree-shake Sentry logger statements to reduce bundle size
    disableLogger: true,

    // Disable Sentry telemetry
    telemetry: false,

    // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
    // See the following for more information:
    // https://docs.sentry.io/product/crons/
    // https://vercel.com/docs/cron-jobs
    automaticVercelMonitors: true,
  });
}

const nextConfig = configWithPlugins;
export default nextConfig;
