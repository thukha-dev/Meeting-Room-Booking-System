const formatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export function toUtcIsoFromLocalInput(localValue: string): string {
  return new Date(localValue).toISOString()
}

export function toUtcIsoFromDateAndTime(localDate: string, localTime: string): string {
  const normalizedTime = localTime.length === 5 ? `${localTime}:00` : localTime
  return new Date(`${localDate}T${normalizedTime}`).toISOString()
}

export function formatUtcToLocal(iso: string): string {
  return `${formatter.format(new Date(iso))} (${getTimezoneLabel()})`
}

function getTimezoneLabel(): string {
  const minutes = -new Date().getTimezoneOffset()
  const sign = minutes >= 0 ? '+' : '-'
  const abs = Math.abs(minutes)
  const hours = Math.floor(abs / 60)
  const mins = abs % 60
  return `UTC${sign}${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}
