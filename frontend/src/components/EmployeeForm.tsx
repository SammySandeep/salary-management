import { useState, type FormEvent } from 'react'
import { Button, InputAdornment, MenuItem, Stack, TextField } from '@mui/material'
import type { Employee, EmployeeInput, FieldErrors, ReferenceData } from '../api/types'
import { fromMinorUnits, toMinorUnits } from '../lib/money'

interface Props {
  referenceData: ReferenceData
  initial?: Employee
  submitting?: boolean
  serverErrors?: FieldErrors
  onSubmit: (input: EmployeeInput) => void
  onCancel?: () => void
}

interface FormState {
  employee_code: string
  full_name: string
  department: string
  job_title: string
  country_code: string
  salary: string
  hire_date: string
}

function initialState(employee?: Employee): FormState {
  return {
    employee_code: employee?.employee_code ?? '',
    full_name: employee?.full_name ?? '',
    department: employee?.department ?? '',
    job_title: employee?.job_title ?? '',
    country_code: employee?.country_code ?? '',
    salary: employee ? fromMinorUnits(employee.annual_salary_cents) : '',
    hire_date: employee?.hire_date ?? '',
  }
}

// Client-side checks give instant feedback; the API re-validates everything and its errors win.
function validate(state: FormState): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!state.employee_code.trim()) errors.employee_code = 'Employee code is required'
  if (!state.full_name.trim()) errors.full_name = 'Full name is required'
  if (!state.department) errors.department = 'Choose a department'
  if (!state.job_title) errors.job_title = 'Choose a job title'
  if (!state.country_code) errors.country_code = 'Choose a country'
  if (!state.hire_date) errors.hire_date = 'Hire date is required'
  const cents = toMinorUnits(state.salary)
  if (cents === null || cents <= 0) errors.salary = 'Enter a positive amount, e.g. 85000 or 85000.50'
  return errors
}

export function EmployeeForm({ referenceData, initial, submitting, serverErrors = {}, onSubmit, onCancel }: Props) {
  const [state, setState] = useState<FormState>(() => initialState(initial))
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const currency = referenceData.countries.find((c) => c.code === state.country_code)?.currency
  const jobTitles = referenceData.departments.find((d) => d.name === state.department)?.job_titles ?? []

  const set = (key: keyof FormState) => (value: string) =>
    setState((prev) => ({
      ...prev,
      [key]: value,
      // Changing department invalidates the chosen title.
      ...(key === 'department' ? { job_title: '' } : {}),
    }))

  const errorFor = (key: string, serverKey = key) => clientErrors[key] ?? serverErrors[serverKey]?.join(', ')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const errors = validate(state)
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) return

    onSubmit({
      employee_code: state.employee_code.trim(),
      full_name: state.full_name.trim(),
      department: state.department,
      job_title: state.job_title,
      country_code: state.country_code,
      annual_salary_cents: toMinorUnits(state.salary)!,
      hire_date: state.hire_date,
    })
  }

  return (
    <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate sx={{ maxWidth: 560 }}>
      <TextField
        label="Employee code"
        value={state.employee_code}
        onChange={(e) => set('employee_code')(e.target.value)}
        error={Boolean(errorFor('employee_code'))}
        helperText={errorFor('employee_code')}
      />
      <TextField
        label="Full name"
        value={state.full_name}
        onChange={(e) => set('full_name')(e.target.value)}
        error={Boolean(errorFor('full_name'))}
        helperText={errorFor('full_name')}
      />
      <TextField
        select
        label="Department"
        value={state.department}
        onChange={(e) => set('department')(e.target.value)}
        error={Boolean(errorFor('department'))}
        helperText={errorFor('department')}
      >
        {referenceData.departments.map((d) => (
          <MenuItem key={d.name} value={d.name}>
            {d.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Job title"
        value={state.job_title}
        onChange={(e) => set('job_title')(e.target.value)}
        disabled={!state.department}
        error={Boolean(errorFor('job_title'))}
        helperText={errorFor('job_title') ?? (!state.department ? 'Choose a department first' : undefined)}
      >
        {jobTitles.map((title) => (
          <MenuItem key={title} value={title}>
            {title}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Country"
        value={state.country_code}
        onChange={(e) => set('country_code')(e.target.value)}
        error={Boolean(errorFor('country_code'))}
        helperText={errorFor('country_code')}
      >
        {referenceData.countries.map((c) => (
          <MenuItem key={c.code} value={c.code}>
            {c.name} ({c.currency})
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="Annual gross base salary"
        value={state.salary}
        onChange={(e) => set('salary')(e.target.value)}
        inputMode="decimal"
        error={Boolean(errorFor('salary', 'annual_salary_cents'))}
        helperText={
          errorFor('salary', 'annual_salary_cents') ??
          (currency ? `In ${currency}, the currency of the selected country` : 'Choose a country to set the currency')
        }
        slotProps={{
          input: { startAdornment: currency ? <InputAdornment position="start">{currency}</InputAdornment> : null },
        }}
      />
      <TextField
        label="Hire date"
        type="date"
        value={state.hire_date}
        onChange={(e) => set('hire_date')(e.target.value)}
        error={Boolean(errorFor('hire_date'))}
        helperText={errorFor('hire_date')}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <Stack direction="row" spacing={2}>
        <Button type="submit" variant="contained" disabled={submitting}>
          {initial ? 'Save changes' : 'Add employee'}
        </Button>
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
      </Stack>
    </Stack>
  )
}
