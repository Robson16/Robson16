'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { HiChevronLeft, HiChevronRight, HiXMark } from 'react-icons/hi2'

export interface LightboxCarouselImage {
  id: string
  url: string
  alt?: string
}

interface LightboxCarouselProps {
  images: LightboxCarouselImage[]
  activeIndex: number | null
  onClose: () => void
  onChangeIndex: (index: number) => void
  fallbackAlt?: string
  closeLabel?: string
  prevLabel?: string
  nextLabel?: string
  sizes?: string
}

export default function LightboxCarousel({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
  fallbackAlt = 'Image preview',
  closeLabel = 'Close modal',
  prevLabel = 'Previous image',
  nextLabel = 'Next image',
  sizes = '94vw',
}: LightboxCarouselProps) {
  const total = images.length
  const isOpen = activeIndex !== null && total > 0

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      } else if (total > 1 && event.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % total)
      } else if (total > 1 && event.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + total) % total)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, activeIndex, total, onClose, onChangeIndex])

  if (!isOpen) return null

  const currentImage = images[activeIndex]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentImage.alt || fallbackAlt}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/90 p-4 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between text-sm text-zinc-300"
        onClick={(event) => event.stopPropagation()}
      >
        <span>{total > 1 ? `${activeIndex + 1} / ${total}` : ''}</span>
        <button
          type="button"
          onClick={onClose}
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
        {total > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + total) % total)}
            aria-label={prevLabel}
            className="absolute left-2 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-zinc-800/90 text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none md:left-4"
          >
            <HiChevronLeft size={24} />
          </button>
        )}

        <div className="relative size-full max-w-6xl">
          <Image
            src={currentImage.url}
            alt={currentImage.alt || `${fallbackAlt} - ${activeIndex + 1}`}
            fill
            sizes={sizes}
            className="object-contain"
            priority
          />
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % total)}
            aria-label={nextLabel}
            className="absolute right-2 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-zinc-800/90 text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none md:right-4"
          >
            <HiChevronRight size={24} />
          </button>
        )}
      </div>

      {total > 1 && (
        <div
          className="mx-auto flex max-w-full gap-2 overflow-x-auto pt-2 pb-1"
          onClick={(event) => event.stopPropagation()}
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => onChangeIndex(index)}
              aria-label={`View image ${index + 1}`}
              className={`relative size-14 shrink-0 cursor-pointer overflow-hidden rounded border-2 transition ${
                index === activeIndex
                  ? 'border-emerald-500'
                  : 'border-zinc-700 opacity-60 hover:opacity-100'
              }`}
            >
              <Image
                src={image.url}
                alt={image.alt || `${fallbackAlt} ${index + 1}`}
                fill
                sizes="56px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
