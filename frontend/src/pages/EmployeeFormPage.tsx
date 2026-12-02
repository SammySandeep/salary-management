import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Paper, Stack, Typography,
} from '@mui/material'
import { ApiError } from '../api/client'
import { useDeleteEmployee, useEmployee, useReferenceData, useSaveEmployee } from '../api/hooks'
import { EmployeeForm } from '../components/EmployeeForm'
import { ErrorMessage, Loading } from '../components/QueryState'

export function EmployeeFormPage() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const navigate = useNavigate()
  const referenceData = useReferenceData()
  const employee = useEmployee(id)
  const save = useSaveEmployee(id)
  const remove = useDeleteEmployee()
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (referenceData.isError) return <ErrorMessage error={referenceData.error} />
  if (employee.isError) return <ErrorMessage error={employee.error} />
  if (!referenceData.data || (id && !employee.data)) return <Loading />

  const saveError = save.error instanceof ApiError ? save.error : undefined
  const hasFieldErrors = saveError && Object.keys(saveError.fieldErrors).length > 0

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h4" component="h1">
          {employee.data ? employee.data.full_name : 'Add employee'}
        </Typography>
        {employee.data && (
          <Button color="error" onClick={() => setConfirmDelete(true)}>
            Delete
          </Button>
        )}
      </Stack>

      {save.isError && !hasFieldErrors && <ErrorMessage error={save.error} />}
      {hasFieldErrors && <Alert severity="error">Please fix the highlighted fields.</Alert>}

      <Paper variant="outlined" sx={{ p: 3 }}>
        <EmployeeForm
          key={employee.data?.id ?? 'new'}
          referenceData={referenceData.data}
          initial={employee.data}
          submitting={save.isPending}
          serverErrors={saveError?.fieldErrors}
          onSubmit={(input) => save.mutate(input, { onSuccess: () => navigate('/employees') })}
          onCancel={() => navigate(-1)}
        />
      </Paper>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Delete this employee?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {employee.data?.full_name} will be removed and excluded from all salary statistics. This can't be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button
            color="error"
            disabled={remove.isPending}
            onClick={() => id && remove.mutate(id, { onSuccess: () => navigate('/employees') })}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
