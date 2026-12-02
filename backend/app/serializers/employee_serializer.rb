# JSON shape of an employee. Amounts are integer minor units plus a currency
# code; the client formats them for display.
class EmployeeSerializer
  def initialize(employee)
    @employee = employee
  end

  def as_json(*)
    {
      id: @employee.id,
      employee_code: @employee.employee_code,
      full_name: @employee.full_name,
      job_title: @employee.job_title,
      department: @employee.department,
      country_code: @employee.country_code,
      country_name: @employee.country&.name,
      currency: @employee.currency,
      annual_salary_cents: @employee.annual_salary_cents,
      annual_salary_usd_cents: @employee.annual_salary_usd_cents,
      hire_date: @employee.hire_date&.iso8601
    }
  end
end
