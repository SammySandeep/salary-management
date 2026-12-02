import type { EmployeeInput, EmployeePage, Employee, FieldErrors, Filters, GroupBy, Insights, ReferenceData } from './types'

export class ApiError extends Error {
  status: number
  fieldErrors: FieldErrors

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
  })

  if (response.status === 204) return undefined as T

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(response.status, body.error ?? `Request failed (${response.status})`, body.errors ?? {})
  }
  return body as T
}

export function toQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

export interface EmployeeListParams extends Filters {
  q?: string
  sort?: string
  direction?: 'asc' | 'desc'
  page?: number
  per_page?: number
}

export const api = {
  referenceData: () => request<ReferenceData>('/api/reference_data'),

  insights: (groupBy: GroupBy, filters: Filters) =>
    request<Insights>(`/api/insights${toQueryString({ group_by: groupBy, ...filters })}`),

  listEmployees: (params: EmployeeListParams) =>
    request<EmployeePage>(`/api/employees${toQueryString({ ...params })}`),

  getEmployee: (id: number) => request<{ data: Employee }>(`/api/employees/${id}`).then((body) => body.data),

  createEmployee: (employee: EmployeeInput) =>
    request<{ data: Employee }>('/api/employees', { method: 'POST', body: JSON.stringify({ employee }) }).then(
      (body) => body.data,
    ),

  updateEmployee: (id: number, employee: EmployeeInput) =>
    request<{ data: Employee }>(`/api/employees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ employee }),
    }).then((body) => body.data),

  deleteEmployee: (id: number) => request<void>(`/api/employees/${id}`, { method: 'DELETE' }),
}
