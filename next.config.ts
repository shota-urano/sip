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

const nextConfig: NextConfig = {};

export default withPWA(nextConfig);
