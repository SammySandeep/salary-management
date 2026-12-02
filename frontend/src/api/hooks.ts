import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type EmployeeListParams } from './client'
import type { EmployeeInput, Filters, GroupBy } from './types'

export function useReferenceData() {
  return useQuery({ queryKey: ['reference-data'], queryFn: api.referenceData, staleTime: Infinity })
}

export function useInsights(groupBy: GroupBy, filters: Filters) {
  return useQuery({
    queryKey: ['insights', groupBy, filters],
    queryFn: () => api.insights(groupBy, filters),
    placeholderData: keepPreviousData,
  })
}

export function useEmployees(params: EmployeeListParams) {
  return useQuery({
    queryKey: ['employees', params],
    queryFn: () => api.listEmployees(params),
    placeholderData: keepPreviousData,
  })
}

export function useEmployee(id: number | undefined) {
  return useQuery({ queryKey: ['employee', id], queryFn: () => api.getEmployee(id!), enabled: id !== undefined })
}

// Any change to an employee can change every list and every statistic, so refresh them all.
function useInvalidateEmployeeData() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['employees'] }),
      queryClient.invalidateQueries({ queryKey: ['employee'] }),
      queryClient.invalidateQueries({ queryKey: ['insights'] }),
    ])
}

export function useSaveEmployee(id?: number) {
  const invalidate = useInvalidateEmployeeData()
  return useMutation({
    mutationFn: (input: EmployeeInput) => (id ? api.updateEmployee(id, input) : api.createEmployee(input)),
    onSuccess: invalidate,
  })
}

export function useDeleteEmployee() {
  const invalidate = useInvalidateEmployeeData()
  return useMutation({ mutationFn: api.deleteEmployee, onSuccess: invalidate })
}
