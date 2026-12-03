/** Money as "KSh 2,400" (CLAUDE.md copy rule). */
export const formatKsh = (amount: number) => `KSh ${Math.round(amount).toLocaleString('en-KE')}`

// Fixed to Nairobi time so the server and browser render the same text.
export const NAIROBI_TIME_ZONE = 'Africa/Nairobi'

/** Hour of day (0–23) in Nairobi. */
export function nairobiHour(date = new Date()) {
  return Number(date.toLocaleString('en-GB', { timeZone: NAIROBI_TIME_ZONE, hour: '2-digit', hour12: false })) % 24
}

/** "Good morning" / "Good afternoon" / "Good evening", by Nairobi time. */
export function greeting(date = new Date()) {
  const hour = nairobiHour(date)
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/** "Friday": today's weekday in Nairobi, for "+5 vs last Friday". */
export const nairobiWeekday = (date = new Date()) =>
  date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, weekday: 'long' })

/** A menu price: "KSh 1,260", or "KSh 892.50" when it has cents (pickup and delivery prices can). */
export function formatPrice(amount: number) {
  if (Number.isInteger(amount)) return formatKsh(amount)
  return `KSh ${amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
