const dateTime = new Intl.DateTimeFormat('cs', { day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit' })
const time = new Intl.DateTimeFormat('cs', { hour: 'numeric', minute: '2-digit' })

export function formatAddedAt(timestamp: number, now = Date.now()): string {
  const isToday = new Date(timestamp).toDateString() === new Date(now).toDateString()
  return isToday ? `Dnes ${time.format(timestamp)}` : dateTime.format(timestamp)
}

export function formatDuration(seconds: number): string {
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}
