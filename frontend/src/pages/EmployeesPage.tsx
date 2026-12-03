import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { Button, InputAdornment, Paper, Stack, TextField, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import { DataGrid, type GridColDef, type GridSortModel } from '@mui/x-data-grid'
import { useEmployees, useReferenceData } from '../api/hooks'
import type { Employee } from '../api/types'
import { FilterBar } from '../components/FilterBar'
import { ErrorMessage, Loading } from '../components/QueryState'
import { formatMoney } from '../lib/money'
import { useUrlFilters } from '../lib/useUrlFilters'

const columns: GridColDef<Employee>[] = [
  { field: 'employee_code', headerName: 'Code', width: 110 },
  { field: 'full_name', headerName: 'Name', flex: 1, minWidth: 160 },
  // Wide enough for the longest title ("Sales Development Representative").
  { field: 'job_title', headerName: 'Job title', flex: 1.3, minWidth: 250, sortable: false },
  { field: 'department', headerName: 'Department', width: 140, sortable: false },
  { field: 'country_name', headerName: 'Country', width: 130, sortable: false },
  {
    field: 'annual_salary',
    headerName: 'Annual salary',
    // Room for the header plus the sort arrow.
    width: 170,
    align: 'right',
    headerAlign: 'right',
    valueGetter: (_value, row) => row.annual_salary_cents,
    renderCell: ({ row }) => formatMoney(row.annual_salary_cents, row.currency),
  },
  {
    field: 'annual_salary_usd',
    headerName: '≈ USD',
    description: 'Converted at fixed rates; salary sorting uses this value so currencies compare fairly',
    width: 110,
    align: 'right',
    headerAlign: 'right',
    sortable: false,
    renderCell: ({ row }) => formatMoney(row.annual_salary_usd_cents, 'USD'),
  },
  { field: 'hire_date', headerName: 'Hire date', width: 115 },
]

const SORT_FIELDS: Record<string, string> = {
  employee_code: 'employee_code',
  full_name: 'full_name',
  annual_salary: 'annual_salary',
  hire_date: 'hire_date',
}

function useDebounced<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])
  return debounced
}

export function EmployeesPage() {
  const navigate = useNavigate()
  const { filters, searchParams, setParams } = useUrlFilters()
  const [search, setSearch] = useState(searchParams.get('q') ?? '')
  const debouncedSearch = useDebounced(search, 300)
  const [pagination, setPagination] = useState({ page: 0, pageSize: 25 })
  const [sortModel, setSortModel] = useState<GridSortModel>([{ field: 'full_name', sort: 'asc' }])

  useEffect(() => {
    setParams({ q: debouncedSearch || undefined })
    setPagination((p) => ({ ...p, page: 0 }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const referenceData = useReferenceData()
  const sort = sortModel[0]
  const employees = useEmployees({
    ...filters,
    q: debouncedSearch || undefined,
    sort: sort ? SORT_FIELDS[sort.field] : undefined,
    direction: sort?.sort ?? undefined,
    page: pagination.page + 1,
    per_page: pagination.pageSize,
  })

  if (referenceData.isError) return <ErrorMessage error={referenceData.error} />
  if (!referenceData.data) return <Loading />

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" component="h1">
          Employees
        </Typography>
        <Button component={RouterLink} to="/employees/new" variant="contained" startIcon={<AddIcon />}>
          Add employee
        </Button>
      </Stack>

      <Stack spacing={2}>
        <TextField
          size="small"
          placeholder="Search by name or employee code"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
            htmlInput: { 'aria-label': 'Search employees' },
          }}
          sx={{ maxWidth: 420 }}
        />
        <FilterBar
          referenceData={referenceData.data}
          filters={filters}
          onChange={(next) => {
            setParams({ country: next.country, department: next.department, job_title: next.job_title })
            setPagination((p) => ({ ...p, page: 0 }))
          }}
        />
      </Stack>

      {employees.isError && <ErrorMessage error={employees.error} />}

      <Paper variant="outlined">
        <DataGrid
          rows={employees.data?.data ?? []}
          columns={columns}
          rowCount={employees.data?.meta.total_count ?? 0}
          loading={employees.isFetching}
          paginationMode="server"
          sortingMode="server"
          paginationModel={pagination}
          onPaginationModelChange={setPagination}
          pageSizeOptions={[25, 50, 100]}
          sortModel={sortModel}
          onSortModelChange={(model) => {
            setSortModel(model)
            setPagination((p) => ({ ...p, page: 0 }))
          }}
          onRowClick={({ row }) => navigate(`/employees/${row.id}`)}
          density="compact"
          disableColumnFilter
          disableRowSelectionOnClick
          sx={{ border: 0, '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          autoHeight
        />
      </Paper>
    </Stack>
  )
}
