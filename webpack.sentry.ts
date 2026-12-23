import { sentryWebpackPlugin } from '@sentry/webpack-plugin';
import type { WebpackPluginInstance } from 'webpack';

export const sentryPlugins = (): WebpackPluginInstance[] => {
  if (!process.env.SENTRY_AUTH_TOKEN) return [];
  return [
    sentryWebpackPlugin({
      url: 'https://glitchtip.example.com',
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: 'your-glitchtip-org',
      project: 'electron-template',
      telemetry: false,
      release: { inject: false, create: false, finalize: false },
    }),
  ];
};
