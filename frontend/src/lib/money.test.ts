import { describe, expect, it } from 'vitest'
import { formatMoney, fromMinorUnits, toMinorUnits } from './money'

describe('toMinorUnits', () => {
  it('rejects empty, negative, non-numeric and over-precise input', () => {
    expect(toMinorUnits('')).toBeNull()
    expect(toMinorUnits('-100')).toBeNull()
    expect(toMinorUnits('12abc')).toBeNull()
    expect(toMinorUnits('10.555')).toBeNull()
  })

  it('converts whole and fractional amounts without floating-point error', () => {
    expect(toMinorUnits('85000')).toBe(8_500_000)
    expect(toMinorUnits('0.1')).toBe(10)
    expect(toMinorUnits('1234.56')).toBe(123_456)
  })

  it('accepts thousands separators and surrounding spaces', () => {
    expect(toMinorUnits(' 1,250,000 ')).toBe(125_000_000)
  })
})

describe('fromMinorUnits', () => {
  it('round-trips with toMinorUnits', () => {
    expect(fromMinorUnits(8_500_000)).toBe('85000')
    expect(fromMinorUnits(8_500_005)).toBe('85000.05')
    expect(toMinorUnits(fromMinorUnits(123_456))).toBe(123_456)
  })
})

describe('formatMoney', () => {
  it('shows a dash for a missing amount', () => {
    expect(formatMoney(null, 'USD')).toBe('—')
  })

  it('formats whole units in the given currency', () => {
    expect(formatMoney(12_345_678, 'USD')).toBe('$123,457')
    expect(formatMoney(250_000_000, 'INR')).toBe('₹2,500,000')
  })
})
