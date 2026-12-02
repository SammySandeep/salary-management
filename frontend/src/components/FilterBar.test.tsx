import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterBar } from './FilterBar'
import { referenceData } from '../test/fixtures'

describe('FilterBar', () => {
  it('clears a job title that does not belong to the newly chosen department', async () => {
    const onChange = vi.fn()
    render(<FilterBar referenceData={referenceData} filters={{ job_title: 'Staff Engineer' }} onChange={onChange} />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Department' }))
    await userEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Sales' }))

    expect(onChange).toHaveBeenCalledWith({ department: 'Sales', job_title: undefined })
  })

  it('resets every filter with "Clear filters"', async () => {
    const onChange = vi.fn()
    render(<FilterBar referenceData={referenceData} filters={{ country: 'IN' }} onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(onChange).toHaveBeenCalledWith({})
  })
})
