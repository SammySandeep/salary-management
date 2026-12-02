import { Button, MenuItem, Stack, TextField } from '@mui/material'
import type { Filters, ReferenceData } from '../api/types'

interface Props {
  referenceData: ReferenceData
  filters: Filters
  onChange: (filters: Filters) => void
}

export function FilterBar({ referenceData, filters, onChange }: Props) {
  const jobTitles = filters.department
    ? (referenceData.departments.find((d) => d.name === filters.department)?.job_titles ?? [])
    : referenceData.departments.flatMap((d) => d.job_titles)

  const update = (key: keyof Filters, value: string) => {
    const next: Filters = { ...filters, [key]: value || undefined }
    // A job title from another department would silently match nobody, so clear it.
    if (key === 'department' && next.job_title && value) {
      const titles = referenceData.departments.find((d) => d.name === value)?.job_titles ?? []
      if (!titles.includes(next.job_title)) next.job_title = undefined
    }
    onChange(next)
  }

  const hasFilters = Boolean(filters.country || filters.department || filters.job_title)

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
      <TextField
        select
        size="small"
        label="Country"
        value={filters.country ?? ''}
        onChange={(e) => update('country', e.target.value)}
        sx={{ minWidth: 180 }}
      >
        <MenuItem value="">All countries</MenuItem>
        {referenceData.countries.map((c) => (
          <MenuItem key={c.code} value={c.code}>
            {c.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Department"
        value={filters.department ?? ''}
        onChange={(e) => update('department', e.target.value)}
        sx={{ minWidth: 180 }}
      >
        <MenuItem value="">All departments</MenuItem>
        {referenceData.departments.map((d) => (
          <MenuItem key={d.name} value={d.name}>
            {d.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Job title"
        value={filters.job_title ?? ''}
        onChange={(e) => update('job_title', e.target.value)}
        sx={{ minWidth: 220 }}
      >
        <MenuItem value="">All job titles</MenuItem>
        {jobTitles.map((title) => (
          <MenuItem key={title} value={title}>
            {title}
          </MenuItem>
        ))}
      </TextField>
      {hasFilters && <Button onClick={() => onChange({})}>Clear filters</Button>}
    </Stack>
  )
}
