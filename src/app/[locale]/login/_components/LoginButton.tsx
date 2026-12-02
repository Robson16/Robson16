'use client'

import { useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useLocale } from 'next-intl'
import { FaGithub } from 'react-icons/fa'

interface LoginButtonProps {
  text: string
}

export function LoginButton({ text }: LoginButtonProps) {
  const locale = useLocale()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl')
  const safeCallbackUrl =
    callbackUrl?.startsWith(`/${locale}/admin`) || callbackUrl === '/admin'
      ? callbackUrl
      : `/${locale}/admin`

  return (
    <button
      onClick={() => signIn('github', { callbackUrl: safeCallbackUrl })}
      className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-zinc-900 px-4 py-3 text-base font-semibold text-white transition-all hover:bg-zinc-800 hover:shadow-lg dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
    >
      <FaGithub className="text-xl" />
      {text}
    </button>
  )
}
