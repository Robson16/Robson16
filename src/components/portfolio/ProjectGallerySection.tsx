'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { PiMagnifyingGlassBold } from 'react-icons/pi'

import LightboxCarousel, {
  type LightboxCarouselImage,
} from '@/components/ui/LightboxCarousel'

interface ProjectGallerySectionProps {
  images: LightboxCarouselImage[]
  title: string
  galleryHeading: string
}

export default function ProjectGallerySection({
  images,
  title,
  galleryHeading,
}: ProjectGallerySectionProps) {
  const t = useTranslations('ProjectDetails')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (images.length === 0) {
    return null
  }

  return (
    <>
      {images.length > 1 && (
        <section className="mt-20 border-t border-zinc-800/50 pt-16">
          <h2 className="mb-12 text-center text-3xl font-semibold text-white">
            {galleryHeading}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {images.slice(1).map((image, sliceIndex) => {
              const realIndex = sliceIndex + 1

              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveIndex(realIndex)}
                  aria-label={`Ver imagem ampliada: ${title} gallery image ${realIndex + 1}`}
                  className="group relative aspect-video w-full cursor-zoom-in overflow-hidden rounded-xl border border-zinc-800 shadow-lg focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
                >
                  <Image
                    src={image.url}
                    alt={`${title} gallery image ${realIndex + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-emerald-800/90 text-white opacity-0 transition-opacity duration-600 ease-in-out group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <PiMagnifyingGlassBold size={30} className="mb-4" />
                    <span className="text-sm tracking-wide uppercase">
                      {t('viewImage')}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <LightboxCarousel
        images={images}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
        fallbackAlt={title}
        closeLabel={t('closeModal', { defaultValue: 'Close modal' })}
      />
    </>
  )
}
