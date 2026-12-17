import { extractFirstLetters } from '@/src/utils/string'

const APP_NAME = 'Dashboard'
const DEFAULT_ICON = '/images/logo-letter.svg'

// the title and the icon of the tab: the logo of the company, or its initials in a green square
export const getTabBrand = (name?: string, logo?: string) => {
  const initials = extractFirstLetters(name ?? '').slice(0, 3)

  if (!initials) return { title: APP_NAME, icon: DEFAULT_ICON }

  const size = initials.length > 2 ? 24 : 30
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#359452"/><text x="32" y="43" text-anchor="middle" fill="#fff" font-family="Helvetica, Arial, sans-serif" font-size="${size}" font-weight="800">${initials}</text></svg>`

  return { title: `${initials} ${APP_NAME}`, icon: logo || `data:image/svg+xml,${encodeURIComponent(svg)}` }
}
