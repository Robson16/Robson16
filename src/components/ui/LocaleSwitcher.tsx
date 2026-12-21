'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useState, useTransition } from 'react'
import { HiChevronDown } from 'react-icons/hi2'

import { usePathname, useRouter } from '@/i18n/routing'

const languages = [
  { key: 'pt', label: 'Português (Brasil)' },
  { key: 'en', label: 'English' },
] as const

export default function LocaleSwitcher() {
  const [isMobile, setIsMobile] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const pathname = usePathname()
  const localActive = useLocale()
  const t = useTranslations('Header')

  useEffect(() => {
    const checkIsMobile = () => setIsMobile(window.innerWidth <= 1024)
    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)
    return () => window.removeEventListener('resize', checkIsMobile)
  }, [])

  const handleLocaleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLocale = event.target.value as 'pt' | 'en'
    if (!nextLocale || nextLocale === localActive) return

    startTransition(() => {
      router.replace(pathname, { locale: nextLocale })
    })
  }

  return (
    <div className={`relative ${isMobile ? 'w-auto' : 'w-52 min-w-52'}`}>
      <select
        value={localActive}
        onChange={handleLocaleChange}
        disabled={isPending}
        aria-label={t('languageSelector')}
        className="w-full cursor-pointer appearance-none rounded-xl border-2 border-solid border-white bg-zinc-900/90 py-2 pr-9 pl-3.5 text-sm font-medium text-white transition-colors hover:border-emerald-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        {languages.map((language) => (
          <option
            key={language.key}
            value={language.key}
            className="bg-zinc-900 text-white"
          >
            {language.label}
          </option>
        ))}
      </select>

      <HiChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-300"
      />
    </div>
  )
}
