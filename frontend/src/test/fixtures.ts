import type { Employee, Insights, ReferenceData } from '../api/types'

export const referenceData: ReferenceData = {
  countries: [
    { code: 'US', name: 'United States', currency: 'USD' },
    { code: 'IN', name: 'India', currency: 'INR' },
  ],
  departments: [
    { name: 'Engineering', job_titles: ['Software Engineer', 'Staff Engineer'] },
    { name: 'Sales', job_titles: ['Account Executive'] },
  ],
  exchange_rates: { reporting_currency: 'USD', as_of: '2026-01-01', usd_per_unit: { USD: '1.0', INR: '0.012' } },
}

export const employee: Employee = {
  id: 7,
  employee_code: 'EMP-00007',
  full_name: 'Priya Iyer',
  job_title: 'Software Engineer',
  department: 'Engineering',
  country_code: 'IN',
  country_name: 'India',
  currency: 'INR',
  annual_salary_cents: 250_000_000,
  annual_salary_usd_cents: 3_000_000,
  hire_date: '2022-04-01',
}

export function insights(overrides: Partial<Insights> = {}): Insights {
  return {
    group_by: 'country',
    currency_mode: 'local',
    exchange_rates_as_of: '2026-01-01',
    summary: { headcount: 3, countries: 2, total_annual_cost_usd_cents: 0, median_usd_cents: 0 },
    groups: [
      { key: 'IN', label: 'India', currency: 'INR', headcount: 1, min_cents: 250_000_000, max_cents: 250_000_000,
        average_cents: 250_000_000, median_cents: 250_000_000 },
      { key: 'US', label: 'United States', currency: 'USD', headcount: 2, min_cents: 10_000_000,
        max_cents: 12_000_000, average_cents: 11_000_000, median_cents: 11_000_000 },
    ],
    ...overrides,
  }
}
