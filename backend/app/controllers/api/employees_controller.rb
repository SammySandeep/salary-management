module Api
  class EmployeesController < BaseController
    PERMITTED = %i[employee_code full_name job_title department country_code annual_salary_cents hire_date].freeze

    def index
      result = EmployeesQuery.call(params.permit(:q, :country, :department, :job_title, :sort, :direction,
                                                 :page, :per_page))

      render json: {
        data: result.records.map { |employee| EmployeeSerializer.new(employee) },
        meta: { page: result.page, per_page: result.per_page,
                total_count: result.total_count, total_pages: result.total_pages }
      }
    end

    def show
      render json: { data: EmployeeSerializer.new(employee) }
    end

    def create
      record = Employee.new(employee_params)
      if record.save
        render json: { data: EmployeeSerializer.new(record) }, status: :created
      else
        render_errors(record)
      end
    end

    def update
      if employee.update(employee_params)
        render json: { data: EmployeeSerializer.new(employee) }
      else
        render_errors(employee)
      end
    end

    def destroy
      employee.destroy!
      head :no_content
    end

    private

    def employee
      @employee ||= Employee.find(params[:id])
    end

    def employee_params
      params.require(:employee).permit(*PERMITTED)
    end

    def render_errors(record)
      render json: { errors: record.errors.to_hash }, status: :unprocessable_content
    end
  end
end
