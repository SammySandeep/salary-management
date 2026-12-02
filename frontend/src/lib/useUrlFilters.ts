import { useSearchParams } from 'react-router-dom'
import type { Filters } from '../api/types'

const FILTER_KEYS = ['country', 'department', 'job_title'] as const

// Filters live in the URL so a view can be bookmarked, shared, or revisited with the back button.
export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: Filters = {}
  FILTER_KEYS.forEach((key) => {
    const value = searchParams.get(key)
    if (value) filters[key] = value
  })

  const setParams = (updates: Record<string, string | undefined>) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(updates).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
        return next
      },
      { replace: true },
    )
  }

  return { filters, searchParams, setParams }
}
