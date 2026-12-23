'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { HiChevronDown } from 'react-icons/hi2'

import { routing, usePathname, useRouter } from '@/i18n/routing'

export interface LocaleOption {
  code: string
  name?: string
}

interface LocaleSwitcherProps {
  locales?: LocaleOption[]
}

function getLocaleLabel(option: LocaleOption, displayLocale: string): string {
  if (option.name?.trim()) {
    return option.name.trim()
  }

  try {
    const displayNames = new Intl.DisplayNames([displayLocale], {
      type: 'language',
    })
    const label = displayNames.of(option.code)
    if (label) {
      return label.charAt(0).toUpperCase() + label.slice(1)
    }
  } catch {
    return option.code.toUpperCase()
  }

  return option.code.toUpperCase()
}

export default function LocaleSwitcher({ locales }: LocaleSwitcherProps) {
  const [isMobile, setIsMobile] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const pathname = usePathname()
  const localActive = useLocale()
  const t = useTranslations('Header')

  const options = useMemo<LocaleOption[]>(() => {
    const source =
      locales && locales.length > 0
        ? locales
        : routing.locales.map((code) => ({ code }))

    const hasCurrent = source.some((item) => item.code === localActive)
    return hasCurrent ? source : [...source, { code: localActive }]
  }, [locales, localActive])

  const allowedCodes = useMemo(
    () => new Set(options.map((item) => item.code)),
    [options],
  )

  useEffect(() => {
    const checkIsMobile = () => setIsMobile(window.innerWidth <= 1024)
    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)
    return () => window.removeEventListener('resize', checkIsMobile)
  }, [])

  const handleLocaleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLocale = event.target.value
    if (
      !nextLocale ||
      nextLocale === localActive ||
      !allowedCodes.has(nextLocale)
    ) {
      return
    }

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
        {options.map((language) => (
          <option
            key={language.code}
            value={language.code}
            className="bg-zinc-900 text-white"
          >
            {getLocaleLabel(language, localActive)}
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
