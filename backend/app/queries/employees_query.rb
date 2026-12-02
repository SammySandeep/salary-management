# Filters, searches, sorts and paginates the employee directory in SQL.
#
# Sorting by salary uses the USD equivalent: sorting raw amounts across
# currencies would rank every INR salary above every USD one.
class EmployeesQuery
  SORTS = {
    "full_name" => "employees.full_name",
    "employee_code" => "employees.employee_code",
    "hire_date" => "employees.hire_date",
    "annual_salary" => Employee::USD_SALARY_SQL
  }.freeze
  DEFAULT_SORT = "full_name"
  DEFAULT_PER_PAGE = 25
  MAX_PER_PAGE = 100

  Result = Data.define(:records, :page, :per_page, :total_count) do
    def total_pages
      (total_count.to_f / per_page).ceil
    end
  end

  def self.call(params = {})
    new(params).call
  end

  def initialize(params = {})
    @params = params.to_h.symbolize_keys
  end

  def call
    scope = Employee.with_fx
                    .filtered(country: @params[:country], department: @params[:department],
                              job_title: @params[:job_title])
                    .search(@params[:q])

    Result.new(
      records: scope.order(Arel.sql("#{sort_column} #{direction}"), id: :asc)
                    .offset((page - 1) * per_page).limit(per_page).to_a,
      page: page,
      per_page: per_page,
      total_count: scope.count
    )
  end

  private

  def sort_column
    SORTS.fetch(@params[:sort].to_s, SORTS.fetch(DEFAULT_SORT))
  end

  def direction
    @params[:direction].to_s.casecmp("desc").zero? ? "DESC" : "ASC"
  end

  def page
    [ @params[:page].to_i, 1 ].max
  end

  def per_page
    requested = @params[:per_page].to_i
    requested.positive? ? [ requested, MAX_PER_PAGE ].min : DEFAULT_PER_PAGE
  end
end
