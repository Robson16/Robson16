'use client'

import clsx from 'clsx'
import { useState } from 'react'
import { FaDownload, FaSpinner } from 'react-icons/fa'

interface DownloadResumeButtonProps {
  locale: string
  label: string
  loadingLabel: string
}

export function DownloadResumeButton({
  locale,
  label,
  loadingLabel,
}: DownloadResumeButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  async function handleDownload() {
    if (isLoading) return

    try {
      setIsLoading(true)

      const response = await fetch(`/api/curriculum?locale=${locale}`)

      if (!response.ok) {
        throw new Error('Failed to generate resume PDF')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `Robson-H-Rodrigues-CV-${locale.toUpperCase()}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading resume:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isLoading}
      aria-busy={isLoading}
      aria-label={isLoading ? loadingLabel : label}
      className={clsx(
        'inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3 text-lg',
        'bg-emerald-800 font-bold text-white transition-all',
        'hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:bg-emerald-800',
      )}
    >
      {isLoading ? loadingLabel : label}
      {isLoading ? (
        <FaSpinner size={16} className="animate-spin" />
      ) : (
        <FaDownload size={16} />
      )}
    </button>
  )
}
