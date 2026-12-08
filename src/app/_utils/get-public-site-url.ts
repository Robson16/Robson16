const fallbackSiteUrl = 'https://robsonhrodrigues.com.br'
const localHostnames = new Set(['localhost', '127.0.0.1', '[::1]'])

export function getPublicSiteUrl(siteUrl?: string) {
  if (!siteUrl) return fallbackSiteUrl

  const parsedUrl = new URL(siteUrl)
  if (
    localHostnames.has(parsedUrl.hostname) ||
    parsedUrl.hostname.endsWith('.localhost')
  ) {
    return fallbackSiteUrl
  }

  return parsedUrl.origin
}
