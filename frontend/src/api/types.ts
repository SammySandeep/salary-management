export interface Employee {
  id: number
  employee_code: string
  full_name: string
  job_title: string
  department: string
  country_code: string
  country_name: string
  currency: string
  annual_salary_cents: number
  annual_salary_usd_cents: number
  hire_date: string
}

export type EmployeeInput = Pick<
  Employee,
  'employee_code' | 'full_name' | 'job_title' | 'department' | 'country_code' | 'annual_salary_cents' | 'hire_date'
>

export interface PageMeta {
  page: number
  per_page: number
  total_count: number
  total_pages: number
}

export interface EmployeePage {
  data: Employee[]
  meta: PageMeta
}

export interface Country {
  code: string
  name: string
  currency: string
}

export interface Department {
  name: string
  job_titles: string[]
}

export interface ReferenceData {
  countries: Country[]
  departments: Department[]
  exchange_rates: {
    reporting_currency: string
    as_of: string
    usd_per_unit: Record<string, string>
  }
}

export type GroupBy = 'country' | 'department' | 'job_title'

export interface Filters {
  country?: string
  department?: string
  job_title?: string
}

export interface InsightGroup {
  key: string
  label: string
  currency: string
  headcount: number
  min_cents: number
  max_cents: number
  average_cents: number
  median_cents: number
}

export interface Insights {
  group_by: GroupBy
  currency_mode: 'local' | 'usd'
  exchange_rates_as_of: string
  summary: {
    headcount: number
    countries: number
    total_annual_cost_usd_cents: number
    median_usd_cents: number | null
  }
  groups: InsightGroup[]
}

export type FieldErrors = Partial<Record<keyof EmployeeInput | string, string[]>>
