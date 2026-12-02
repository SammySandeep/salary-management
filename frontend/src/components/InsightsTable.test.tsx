import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { InsightsTable } from './InsightsTable'
import { insights } from '../test/fixtures'

describe('InsightsTable', () => {
  it('shows an empty state when no employees match', () => {
    render(<InsightsTable insights={insights({ groups: [] })} />)

    expect(screen.getByText('No employees match these filters.')).toBeInTheDocument()
  })

  it('formats each row in its own currency', () => {
    render(<InsightsTable insights={insights()} />)

    expect(screen.getAllByText('₹2,500,000').length).toBeGreaterThan(0)
    expect(screen.getAllByText('$110,000').length).toBeGreaterThan(0)
  })

  it('does not draw range bars across different currencies', () => {
    render(<InsightsTable insights={insights()} />)

    expect(screen.queryByText('Range (median marked)')).not.toBeInTheDocument()
  })

  it('draws range bars when every row shares one currency', () => {
    const usdOnly = insights({ currency_mode: 'usd', group_by: 'department' })
    usdOnly.groups = usdOnly.groups.map((g) => ({ ...g, currency: 'USD' }))
    render(<InsightsTable insights={usdOnly} />)

    expect(screen.getByText('Range (median marked)')).toBeInTheDocument()
  })
})
