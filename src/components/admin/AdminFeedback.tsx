'use client'

export type AdminFeedbackStatus = 'idle' | 'loading' | 'success' | 'error'

export interface AdminFeedbackState {
  status: AdminFeedbackStatus
  message: string
}

interface AdminFeedbackProps {
  feedback: AdminFeedbackState
  className?: string
}

export default function AdminFeedback({
  feedback,
  className = '',
}: AdminFeedbackProps) {
  if (!feedback.message) return null

  const styles = {
    idle: 'text-zinc-300',
    loading: 'text-amber-400',
    success: 'text-emerald-400',
    error: 'text-red-400',
  }

  return (
    <p
      role={feedback.status === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`text-center text-sm font-medium ${styles[feedback.status]} ${className}`}
    >
      {feedback.message}
    </p>
  )
}
