import { Link as RouterLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppBar, Box, Container, Tab, Tabs, Toolbar, Typography } from '@mui/material'
import { EmployeeFormPage } from './pages/EmployeeFormPage'
import { EmployeesPage } from './pages/EmployeesPage'
import { InsightsPage } from './pages/InsightsPage'

function Navigation() {
  const { pathname } = useLocation()
  const current = pathname.startsWith('/employees') ? '/employees' : '/'

  return (
    <Tabs value={current} textColor="inherit" indicatorColor="secondary" aria-label="Main navigation">
      <Tab label="Insights" value="/" component={RouterLink} to="/" />
      <Tab label="Employees" value="/employees" component={RouterLink} to="/employees" />
    </Tabs>
  )
}

export default function App() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ gap: 4 }}>
          <Typography variant="h6" component="div">
            ACME Salaries
          </Typography>
          <Navigation />
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Routes>
          <Route path="/" element={<InsightsPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/employees/new" element={<EmployeeFormPage />} />
          <Route path="/employees/:id" element={<EmployeeFormPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </Box>
  )
}
