import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material'
import type { Insights } from '../api/types'
import { formatMoney } from '../lib/money'

const GROUP_LABELS = { country: 'Country', department: 'Department', job_title: 'Job title' } as const

// A bar showing where the median sits between the group's min and max.
function RangeBar({ min, median, max, scaleMax }: { min: number; median: number; max: number; scaleMax: number }) {
  const pct = (value: number) => `${(value / scaleMax) * 100}%`
  return (
    <Box sx={{ position: 'relative', height: 8, bgcolor: 'action.hover', borderRadius: 4, minWidth: 120 }}>
      <Box
        sx={{ position: 'absolute', left: pct(min), width: `calc(${pct(max)} - ${pct(min)})`, height: '100%',
              bgcolor: 'primary.light', borderRadius: 4 }}
      />
      <Box sx={{ position: 'absolute', left: pct(median), width: 3, height: '100%', bgcolor: 'primary.dark' }} />
    </Box>
  )
}

export function InsightsTable({ insights }: { insights: Insights }) {
  // Ranges are only drawn against each other when all rows share one currency.
  const comparable = new Set(insights.groups.map((g) => g.currency)).size === 1
  const scaleMax = Math.max(...insights.groups.map((g) => g.max_cents), 1)

  return (
    <TableContainer>
      <Table size="small" aria-label="Salary statistics">
        <TableHead>
          <TableRow>
            <TableCell>{GROUP_LABELS[insights.group_by]}</TableCell>
            <TableCell align="right">Headcount</TableCell>
            <TableCell align="right">Min</TableCell>
            <TableCell align="right">Median</TableCell>
            <TableCell align="right">Average</TableCell>
            <TableCell align="right">Max</TableCell>
            {comparable && <TableCell>Range (median marked)</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {insights.groups.map((g) => (
            <TableRow key={g.key} hover>
              <TableCell>
                {g.label}
                {insights.currency_mode === 'local' && insights.group_by === 'country' && (
                  <Box component="span" sx={{ color: 'text.secondary', ml: 1 }}>
                    {g.currency}
                  </Box>
                )}
              </TableCell>
              <TableCell align="right">{g.headcount.toLocaleString('en-US')}</TableCell>
              <TableCell align="right">{formatMoney(g.min_cents, g.currency)}</TableCell>
              <TableCell align="right">
                <strong>{formatMoney(g.median_cents, g.currency)}</strong>
              </TableCell>
              <TableCell align="right">{formatMoney(g.average_cents, g.currency)}</TableCell>
              <TableCell align="right">{formatMoney(g.max_cents, g.currency)}</TableCell>
              {comparable && (
                <TableCell>
                  <Tooltip title={`${formatMoney(g.min_cents, g.currency)} – ${formatMoney(g.max_cents, g.currency)}`}>
                    <Box>
                      <RangeBar min={g.min_cents} median={g.median_cents} max={g.max_cents} scaleMax={scaleMax} />
                    </Box>
                  </Tooltip>
                </TableCell>
              )}
            </TableRow>
          ))}
          {insights.groups.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                No employees match these filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
