FactoryBot.define do
  factory :employee do
    sequence(:employee_code) { |n| format("EMP-%05d", n) }
    full_name { "Ada Lovelace" }
    department { "Engineering" }
    job_title { "Software Engineer" }
    country_code { "US" }
    annual_salary_cents { 100_000_00 }
    hire_date { Date.new(2022, 4, 1) }
  end
end
