// Amounts travel as integer minor units (cents) to avoid floating-point money.
// These helpers are the only place that converts to and from what a person types or reads.

const formatters = new Map<string, Intl.NumberFormat>()

export function formatMoney(cents: number | null | undefined, currency: string): string {
  if (cents === null || cents === undefined) return '—'

  const key = currency
  if (!formatters.has(key)) {
    formatters.set(
      key,
      new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }),
    )
  }
  return formatters.get(key)!.format(cents / 100)
}

/** "85,000.5" -> 8500050. Returns null for anything that isn't a non-negative amount with ≤2 decimals. */
export function toMinorUnits(input: string): number | null {
  const cleaned = input.replace(/[,\s]/g, '')
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(cleaned)
  if (!match) return null

  const [, whole, fraction = ''] = match
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

/** 8500050 -> "85000.50", for pre-filling an input. Whole amounts drop the decimals. */
export function fromMinorUnits(cents: number): string {
  const whole = Math.trunc(cents / 100)
  const fraction = cents % 100
  return fraction === 0 ? String(whole) : `${whole}.${String(fraction).padStart(2, '0')}`
}
