import React from 'react'
import { toast } from './use-toast'

interface FeedbackToastProps {
  message: string
  type?: 'success' | 'error' | 'info' | 'warning'
  duration?: number
}

export const showFeedbackToast = ({ message, type = 'info', duration = 5000 }: FeedbackToastProps) => {
  toast({
    title: type.charAt(0).toUpperCase() + type.slice(1),
    description: message,
    variant: type === 'error' ? 'destructive' : type,
    duration: duration
  })
}

export const FeedbackToast: React.FC<FeedbackToastProps> = ({ message, type = 'info', duration = 5000 }) => {
  React.useEffect(() => {
    showFeedbackToast({ message, type, duration })
  }, [message, type, duration])

  return null
}