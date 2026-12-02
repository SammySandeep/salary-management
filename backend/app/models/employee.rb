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

  def country
    Country.find(country_code)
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
