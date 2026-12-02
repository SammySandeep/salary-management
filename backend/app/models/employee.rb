class Employee < ApplicationRecord
  before_validation :normalize_fields
  before_validation :assign_currency_from_country

  validates :employee_code, presence: true, uniqueness: true, length: { maximum: 20 }
  validates :full_name, presence: true, length: { maximum: 120 }
  validates :department, inclusion: { in: ->(_) { JobCatalog.departments }, message: "is not a known department" }
  validates :job_title, inclusion: { in: ->(_) { JobCatalog.job_titles }, message: "is not a known job title" }
  validates :country_code, inclusion: { in: ->(_) { Country.codes }, message: "is not a supported country" }
  validates :annual_salary_cents, numericality: { only_integer: true, greater_than: 0 }
  validates :hire_date, presence: true
  validate :job_title_belongs_to_department
  validate :hire_date_not_in_future

  USD_SALARY_SQL = "employees.annual_salary_cents * fx.usd_rate".freeze

  # Joins the fixed rate table so queries can use USD_SALARY_SQL.
  scope :with_fx, lambda {
    joins("INNER JOIN (#{ExchangeRates.values_sql}) AS fx(currency, usd_rate) ON fx.currency = employees.currency")
  }

  scope :filtered, lambda { |country: nil, department: nil, job_title: nil|
    scope = all
    scope = scope.where(country_code: country.to_s.upcase) if country.present?
    scope = scope.where(department: department) if department.present?
    scope = scope.where(job_title: job_title) if job_title.present?
    scope
  }

  scope :search, lambda { |term|
    next all if term.blank?

    pattern = "%#{sanitize_sql_like(term.strip)}%"
    where("employees.full_name ILIKE :pattern OR employees.employee_code ILIKE :pattern", pattern: pattern)
  }

  def country
    Country.find(country_code)
  end

  def annual_salary_usd_cents
    ExchangeRates.to_usd_cents(annual_salary_cents, currency)
  end

  private

  def normalize_fields
    self.employee_code = employee_code.to_s.strip.upcase.presence
    self.full_name = full_name.to_s.squish.presence
    self.country_code = country_code.to_s.strip.upcase.presence
  end

  def assign_currency_from_country
    self.currency = country&.currency
  end

  def job_title_belongs_to_department
    return if department.blank? || job_title.blank?
    return unless JobCatalog.departments.include?(department) && JobCatalog.job_titles.include?(job_title)
    return if JobCatalog.titles_for(department).include?(job_title)

    errors.add(:job_title, "does not belong to the #{department} department")
  end

  def hire_date_not_in_future
    return if hire_date.blank? || hire_date <= Date.current

    errors.add(:hire_date, "can't be in the future")
  end
end
