import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit(
  // sw option renames the generated SW file to avoid overwriting our custom public/sw.js
  // that handles SHOW_NOTIFICATION and notificationclick. Type narrowing in the Next.js
  // TS plugin misidentifies this config shape, so we cast to satisfy it.
  {
    dest: "public",
    sw: "pwa-sw.js",
    disable: process.env.NODE_ENV === "development",
    register: true,
    workboxOptions: { skipWaiting: true },
  } as Parameters<typeof withPWAInit>[0]
);

const nextConfig: NextConfig = {
  // PWA (next-pwa) adds a webpack config. In development, PWA is disabled so
  // Turbopack can be used safely. The empty turbopack config silences the
  // "webpack config but no turbopack config" error in Next.js 16.
  turbopack: {},
};

export default withPWA(nextConfig);
