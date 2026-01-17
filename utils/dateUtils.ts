// Utility functions for handling dates and timezones

export const formatDateForBackend = (date: Date): string => {
  // Convert to UTC and format as YYYY-MM-DD for backend
  return date.toISOString().split('T')[0]
}

export const formatDateTimeForBackend = (date: Date): string => {
  // Convert to UTC and format as ISO string for backend
  return date.toISOString()
}

export const parseBackendDate = (dateString: string): Date => {
  // Parse backend date string (assuming it's in UTC) and convert to local timezone
  return new Date(dateString)
}

export const formatDateForDisplay = (dateString: string): string => {
  // Format date for display in local timezone
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export const formatDateTimeForDisplay = (dateString: string): string => {
  // Format date and time for display in local timezone
  const date = new Date(dateString)
  return date.toLocaleString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const formatTimeForDisplay = (dateString: string): string => {
  // Format time for display in local timezone
  const date = new Date(dateString)
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const getLocalTimezone = (): string => {
  // Get the local timezone
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

export const convertToLocalTime = (utcDateString: string): Date => {
  // Convert UTC date string to local time
  const utcDate = new Date(utcDateString)
  return new Date(utcDate.getTime() + utcDate.getTimezoneOffset() * 60000)
}

export const convertToUTC = (localDate: Date): Date => {
  // Convert local date to UTC
  return new Date(localDate.getTime() - localDate.getTimezoneOffset() * 60000)
}