import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

let r2RemotePattern
if (process.env.CLOUDFLARE_PUBLIC_URL) {
  try {
    const publicUrl = new URL(process.env.CLOUDFLARE_PUBLIC_URL)
    const pathname = publicUrl.pathname.replace(/\/+$/, '')

    r2RemotePattern = {
      protocol: publicUrl.protocol.slice(0, -1),
      hostname: publicUrl.hostname,
      port: publicUrl.port,
      pathname: `${pathname}/**`,
    }
  } catch (error) {
    console.warn(
      'The variable CLOUDFLARE_PUBLIC_URL is invalid or missing. Please check your environment variables: ',
      error,
    )
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@react-pdf/renderer'],
  experimental: {
    serverActions: {
      bodySizeLimit: '20mb',
    },
    staticGenerationMinPagesPerWorker: 40,
    staticGenerationMaxConcurrency: 4,
  },
  images: {
    dangerouslyAllowLocalIP: true,
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'github.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
}

if (r2RemotePattern) {
  nextConfig.images.remotePatterns.push(r2RemotePattern)
}

export default withNextIntl(nextConfig)
