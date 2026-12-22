/** Formats a YYYY-MM-DD date without shifting it into the visitor's time zone. */
export function formatDate(isoDate: string, options?: { weekday?: boolean }) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: options?.weekday ? 'long' : undefined,
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`))
}
