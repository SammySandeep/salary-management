import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EmployeeForm } from './EmployeeForm'
import { employee, referenceData } from '../test/fixtures'

async function choose(label: string, option: string) {
  await userEvent.click(screen.getByRole('combobox', { name: label }))
  await userEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: option }))
}

describe('EmployeeForm', () => {
  it('blocks submission and explains each missing field', async () => {
    const onSubmit = vi.fn()
    render(<EmployeeForm referenceData={referenceData} onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add employee' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
    expect(screen.getByText(/Enter a positive amount/)).toBeInTheDocument()
  })

  it('shows field errors returned by the API', () => {
    render(
      <EmployeeForm referenceData={referenceData} initial={employee} onSubmit={vi.fn()}
                    serverErrors={{ employee_code: ['has already been taken'] }} />,
    )

    expect(screen.getByText('has already been taken')).toBeInTheDocument()
  })

  it('only offers job titles from the chosen department', async () => {
    render(<EmployeeForm referenceData={referenceData} onSubmit={vi.fn()} />)

    await choose('Department', 'Sales')
    await userEvent.click(screen.getByRole('combobox', { name: 'Job title' }))

    const options = within(screen.getByRole('listbox')).getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['Account Executive'])
  })

  it('submits the salary as integer minor units in the country currency', async () => {
    const onSubmit = vi.fn()
    render(<EmployeeForm referenceData={referenceData} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Employee code'), 'EMP-1')
    await userEvent.type(screen.getByLabelText('Full name'), 'Ada Lovelace')
    await choose('Department', 'Engineering')
    await choose('Job title', 'Staff Engineer')
    await choose('Country', 'United States (USD)')
    await userEvent.type(screen.getByLabelText('Annual gross base salary'), '185,000.50')
    await userEvent.type(screen.getByLabelText('Hire date'), '2024-02-01')
    expect(screen.getByText('In USD, the currency of the selected country')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Add employee' }))

    expect(onSubmit).toHaveBeenCalledWith({
      employee_code: 'EMP-1',
      full_name: 'Ada Lovelace',
      department: 'Engineering',
      job_title: 'Staff Engineer',
      country_code: 'US',
      annual_salary_cents: 18_500_050,
      hire_date: '2024-02-01',
    })
  })

  it('pre-fills an existing employee for editing', () => {
    render(<EmployeeForm referenceData={referenceData} initial={employee} onSubmit={vi.fn()} />)

    expect(screen.getByLabelText('Full name')).toHaveValue('Priya Iyer')
    expect(screen.getByLabelText('Annual gross base salary')).toHaveValue('2500000')
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
  })
})
