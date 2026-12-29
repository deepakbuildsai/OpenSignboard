/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  agentRules: false, // AGENTS.md in this project is written by hand
  experimental: { agentUpgrade: false },
  // Some hosts, Hostinger among them, run a compact "standalone" build that only contains files Next.js knows about.
  // The example pictures are read by name, so they must be listed. OSB_STANDALONE lets the tests run the same way.
  output: process.env.OSB_STANDALONE ? 'standalone' : undefined,
  outputFileTracingIncludes: { '/**': ['./content/samples/**/*'] },
  serverExternalPackages: ['mysql2', 'nodemailer', 'sharp'],
  // Always put the title, description and canonical link in <head>, for every visitor and every bot.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
      ] },
      { source: '/(admin|setup)/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/(admin|setup)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};
