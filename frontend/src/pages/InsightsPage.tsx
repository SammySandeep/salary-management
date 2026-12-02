import { Alert, Card, CardContent, Grid, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { useInsights, useReferenceData } from '../api/hooks'
import type { GroupBy } from '../api/types'
import { FilterBar } from '../components/FilterBar'
import { InsightsTable } from '../components/InsightsTable'
import { ErrorMessage, Loading } from '../components/QueryState'
import { formatMoney } from '../lib/money'
import { useUrlFilters } from '../lib/useUrlFilters'

const GROUPINGS: { value: GroupBy; label: string }[] = [
  { value: 'country', label: 'Country' },
  { value: 'department', label: 'Department' },
  { value: 'job_title', label: 'Job title' },
]

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h5" component="p" sx={{ fontWeight: 600 }}>
          {value}
        </Typography>
        {hint && (
          <Typography variant="caption" color="text.secondary">
            {hint}
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

export function InsightsPage() {
  const { filters, searchParams, setParams } = useUrlFilters()
  const groupBy = (searchParams.get('group_by') as GroupBy | null) ?? 'country'
  const referenceData = useReferenceData()
  const insights = useInsights(groupBy, filters)

  if (referenceData.isError) return <ErrorMessage error={referenceData.error} />
  if (!referenceData.data) return <Loading />

  const data = insights.data
  const ratesNote = data ? `USD at fixed rates as of ${data.exchange_rates_as_of}` : undefined

  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" component="h1">
          How we pay people
        </Typography>
        <Typography color="text.secondary">
          Salary ranges, medians and averages across the organisation. Narrow down with filters.
        </Typography>
      </div>

      <FilterBar
        referenceData={referenceData.data}
        filters={filters}
        onChange={(next) =>
          setParams({ country: next.country, department: next.department, job_title: next.job_title })
        }
      />

      {insights.isError && <ErrorMessage error={insights.error} />}
      {!data && insights.isPending && <Loading />}

      {data && (
        <>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard label="Employees" value={data.summary.headcount.toLocaleString('en-US')}
                        hint={`Across ${data.summary.countries} countries`} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard label="Median salary" value={formatMoney(data.summary.median_usd_cents, 'USD')}
                        hint={ratesNote} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard label="Total annual salary cost"
                        value={formatMoney(data.summary.total_annual_cost_usd_cents, 'USD')} hint={ratesNote} />
            </Grid>
          </Grid>

          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}
                   justifyContent="space-between" alignItems={{ sm: 'center' }}>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={groupBy}
                onChange={(_, value: GroupBy | null) => value && setParams({ group_by: value })}
                aria-label="Group salaries by"
              >
                {GROUPINGS.map((g) => (
                  <ToggleButton key={g.value} value={g.value}>
                    By {g.label.toLowerCase()}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              <Alert severity="info" variant="outlined" sx={{ py: 0 }}>
                {data.currency_mode === 'local'
                  ? 'Amounts in local currency.'
                  : `Amounts converted to USD at fixed rates (as of ${data.exchange_rates_as_of}) so countries can be compared.`}
              </Alert>
            </Stack>
            <InsightsTable insights={data} />
          </Paper>
        </>
      )}
    </Stack>
  )
}
