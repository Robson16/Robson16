'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { PiMagnifyingGlassBold } from 'react-icons/pi'

export interface LightboxImage {
  id: string
  url: string
  alt?: string
}

interface LightboxImageProps {
  image: LightboxImage
  alt: string
  hoverLabel?: string
  openLabel?: string
  closeLabel?: string
  sizes?: string
}

export default function LightboxImage({
  image,
  alt,
  hoverLabel = 'View image',
  openLabel,
  closeLabel = 'Close modal',
  sizes = '94vw',
}: LightboxImageProps) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const accessibleOpenLabel = openLabel ?? `${hoverLabel}: ${alt}`

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={accessibleOpenLabel}
        className="group relative mb-16 block aspect-4/3 w-full cursor-zoom-in overflow-hidden rounded-xl border border-zinc-800 shadow-2xl focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
      >
        <Image
          src={image.url}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 1024px"
          loading="eager"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-emerald-800/90 text-white opacity-0 transition-opacity duration-600 ease-in-out group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <PiMagnifyingGlassBold size={30} className="mb-4" />
          <span className="text-sm tracking-wide uppercase">{hoverLabel}</span>
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={image.alt || alt}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/90 p-4 backdrop-blur-sm md:p-6"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="flex justify-end"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={closeLabel}
              className="cursor-pointer rounded-full bg-zinc-800/90 p-2 text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              <HiXMark size={22} />
            </button>
          </div>

          <div
            className="relative my-auto flex h-[75vh] w-full items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative size-full max-w-6xl">
              <Image
                src={image.url}
                alt={image.alt || alt}
                fill
                sizes={sizes}
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
