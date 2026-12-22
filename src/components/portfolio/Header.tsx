'use client'

import NextLink from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { IoIosMenu, IoMdClose } from 'react-icons/io'

import LocaleSwitcher from '@/components/ui/LocaleSwitcher'

import AdminBar from './AdminBar'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  const t = useTranslations('Header')

  const pathname = usePathname()
  const params = useParams()
  const locale = (params.locale as string) || 'pt'

  const isHomePage = pathname === '/' || pathname === `/${locale}`

  useEffect(() => {
    if (!isHomePage) return

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)

      const sections = [
        { id: 'home', offset: 0 },
        { id: 'about', offset: 200 },
        { id: 'portfolio', offset: 200 },
        { id: 'contact', offset: 200 },
      ]

      let currentSection = 'home'

      sections.forEach(({ id, offset }) => {
        const element = document.getElementById(id)
        if (element && window.scrollY >= element.offsetTop - offset) {
          currentSection = id
        }
      })

      setActiveSection((prevSection) =>
        prevSection !== currentSection ? currentSection : prevSection,
      )
    }

    window.addEventListener('scroll', handleScroll)

    handleScroll() // Call to check the position when loading the page

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [isHomePage])

  const navPaddingClass = isScrolled || !isHomePage ? 'lg:py-6' : 'lg:py-5'

  const headerBgClass =
    isScrolled || !isHomePage ? 'bg-zinc-800 shadow-lg' : 'bg-transparent'

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-all duration-300 ${headerBgClass}`}
    >
      <AdminBar />
      <div className={`container mx-auto transition-all ${navPaddingClass}`}>
        <nav className="flex items-start justify-between transition-all max-lg:px-4 max-lg:py-6 lg:items-center lg:justify-center lg:space-x-10">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="z-1081 flex flex-col gap-2 bg-transparent text-white lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
          >
            {isOpen ? <IoMdClose size={45} /> : <IoIosMenu size={45} />}
          </button>

          <div
            className={`z-1080 flex transition-all max-lg:absolute max-lg:top-0 max-lg:left-0 max-lg:h-screen max-lg:w-80 max-lg:bg-emerald-800 max-lg:px-4 max-lg:pt-20 lg:items-center lg:justify-center ${isOpen ? 'max-lg:translate-x-0' : 'max-lg:translate-x-[-120%]'}`}
          >
            <ul className="flex flex-col text-lg font-bold text-white lg:flex-row lg:space-x-10 lg:text-center">
              {[
                { label: t('home'), href: 'home' },
                { label: t('about'), href: 'about' },
                { label: t('portfolio'), href: 'portfolio' },
                { label: t('contact'), href: 'contact' },
              ].map(({ label, href }) => {
                const linkHref = isHomePage ? `#${href}` : `/${locale}#${href}`

                const isActive = isHomePage && activeSection === href

                return (
                  <li key={href} className="flex items-center py-2 lg:py-0">
                    <NextLink
                      onClick={() => setIsOpen(false)}
                      href={linkHref}
                      className={`text-white lg:hover:text-emerald-500 ${isActive ? 'rounded-none border-b-2 border-white' : ''}`}
                    >
                      {label}
                    </NextLink>
                  </li>
                )
              })}
            </ul>
          </div>

          <LocaleSwitcher />
        </nav>
      </div>
    </header>
  )
}
