import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Our own destination photos are served at 85-90 so they stay crisp.
    qualities: [75, 85, 90],
    remotePatterns: [
      { protocol: "https", hostname: "thumb.wikimedia.org" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  async redirects() {
    // The bare root has no page of its own (only /[locale] does) and proxy.ts
    // does not reliably intercept the literal "/" path in this Next version
    // (verified: every other path reaches it, "/" does not). This routing-layer
    // redirect is independent of the layout/middleware tree entirely.
    return [
      // One address per page: www.speednetrdc.com goes to speednetrdc.com
      // (the canonical address everywhere), keeping the path and the query.
      // /api keeps 308, which makes a redirected POST stay a POST; pages get
      // the classic 301. The /api rule must stay first.
      {
        source: "/api/:path*",
        has: [{ type: "host", value: "www.speednetrdc.com" }],
        destination: "https://speednetrdc.com/api/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.speednetrdc.com" }],
        destination: "https://speednetrdc.com/:path*",
        statusCode: 301,
      },
      { source: "/", destination: "/en", permanent: false },
      // Short address for the TikTok bio, so Google Analytics counts those visits
      // as tiktok / social. Temporary, so the destination can still change.
      {
        source: "/tiktok",
        destination: "/fr?utm_source=tiktok&utm_medium=social&utm_campaign=bio",
        permanent: false,
      },
      // Transatel's catalogue spelled Namibia "Nambia"; keep the old address working.
      { source: "/:locale/destinations/nambia", destination: "/:locale/destinations/namibia", permanent: true },
      { source: "/:locale/destinations/nambia/:path*", destination: "/:locale/destinations/namibia/:path*", permanent: true },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
