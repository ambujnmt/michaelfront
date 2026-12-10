/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['sweetalert2', 'react-quill-new'],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  poweredByHeader: false,
  compress: true,

  // Files in /public are served with "max-age=0" by default, so every visit
  // re-validated ~70 MB of template CSS/JS/images/videos. These files are not
  // content-hashed, so keep the cache moderate and let browsers revalidate
  // in the background (stale-while-revalidate) rather than marking them immutable.
  async headers() {
    return [
      {
        source: '/assets/:all*(mp4|webm|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|eot)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }], // 30 days
      },
      {
        source: '/assets/:all*(css|js)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }], // 1 day
      },
    ]
  },
}

module.exports = nextConfig
