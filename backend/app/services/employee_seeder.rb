# Generates a realistic, deterministic workforce.
#
# Determinism: every random choice comes from one Random seeded with `seed`, and
# hire dates are relative to a fixed REFERENCE_DATE (not today), so the same
# arguments always produce exactly the same rows.
#
# Realism: country and department mixes are weighted, each job title has a US
# salary band, and each country applies a pay factor before converting to local
# currency with the fixed exchange rates.
class EmployeeSeeder
  REFERENCE_DATE = Date.new(2026, 1, 1)
  BATCH_SIZE = 1_000
  NAMES_PATH = Rails.root.join("db/seed_data/names_by_country.yml")

  COUNTRY_WEIGHTS = { "US" => 30, "IN" => 25, "GB" => 12, "DE" => 10, "CA" => 8, "FR" => 6, "AU" => 5, "SG" => 4 }.freeze

  # How a role in each country pays relative to the same role in the US, in USD.
  COUNTRY_PAY_FACTOR = {
    "US" => 1.0, "IN" => 0.28, "GB" => 0.75, "DE" => 0.78, "CA" => 0.80, "FR" => 0.68, "AU" => 0.82, "SG" => 0.80
  }.freeze

  DEPARTMENT_WEIGHTS = {
    "Engineering" => 35, "Sales" => 18, "Customer Support" => 14, "Marketing" => 8,
    "Product" => 6, "Finance" => 6, "Design" => 5, "People" => 5
  }.freeze

  # [weight within department, US annual salary band in USD]
  TITLE_PROFILES = {
    "Software Engineer" => [ 40, 95_000..130_000 ],
    "Senior Software Engineer" => [ 30, 130_000..175_000 ],
    "Staff Engineer" => [ 8, 170_000..220_000 ],
    "Engineering Manager" => [ 10, 165_000..215_000 ],
    "QA Engineer" => [ 12, 75_000..105_000 ],
    "Product Manager" => [ 65, 110_000..150_000 ],
    "Senior Product Manager" => [ 35, 145_000..185_000 ],
    "Product Designer" => [ 65, 85_000..120_000 ],
    "Senior Product Designer" => [ 35, 115_000..150_000 ],
    "Sales Development Representative" => [ 40, 50_000..70_000 ],
    "Account Executive" => [ 45, 75_000..115_000 ],
    "Sales Manager" => [ 15, 120_000..160_000 ],
    "Marketing Specialist" => [ 70, 60_000..85_000 ],
    "Marketing Manager" => [ 30, 95_000..130_000 ],
    "Support Specialist" => [ 85, 42_000..58_000 ],
    "Support Team Lead" => [ 15, 60_000..80_000 ],
    "Financial Analyst" => [ 70, 70_000..95_000 ],
    "Finance Manager" => [ 30, 110_000..145_000 ],
    "HR Generalist" => [ 65, 60_000..80_000 ],
    "HR Business Partner" => [ 35, 85_000..115_000 ]
  }.freeze

  # Local salaries are rounded to a whole number of this many currency units.
  ROUND_TO_UNITS = 500

  def self.call(...)
    new(...).call
  end

  def initialize(count:, seed: 42)
    @count = count
    @random = Random.new(seed)
    @names = YAML.load_file(NAMES_PATH)
  end

  # Builds attribute hashes without touching the database (pure, easy to test).
  def attributes
    @attributes ||= Array.new(@count) { |index| build_attributes(index) }
  end

  # Inserts in batches; returns the number of employees created.
  def call
    now = Time.current
    attributes.each_slice(BATCH_SIZE) do |batch|
      Employee.insert_all!(batch.map { |row| row.merge(created_at: now, updated_at: now) })
    end
    @count
  end

  private

  def build_attributes(index)
    country = Country.find(pick(COUNTRY_WEIGHTS))
    department = pick(DEPARTMENT_WEIGHTS)
    job_title = pick(JobCatalog.titles_for(department).index_with { |title| TITLE_PROFILES.fetch(title).first })

    {
      employee_code: format("EMP-%05d", index + 1),
      full_name: full_name_for(country.code),
      department: department,
      job_title: job_title,
      country_code: country.code,
      currency: country.currency,
      annual_salary_cents: salary_cents_for(job_title, country),
      hire_date: REFERENCE_DATE - @random.rand(30..(12 * 365))
    }
  end

  def full_name_for(country_code)
    names = @names.fetch(country_code)
    "#{names.fetch('first').sample(random: @random)} #{names.fetch('last').sample(random: @random)}"
  end

  def salary_cents_for(job_title, country)
    usd = @random.rand(TITLE_PROFILES.fetch(job_title).last) * COUNTRY_PAY_FACTOR.fetch(country.code)
    local_units = (BigDecimal(usd.to_s) / ExchangeRates.rate_for(country.currency))
    rounded_units = (local_units / ROUND_TO_UNITS).round * ROUND_TO_UNITS
    rounded_units.to_i * 100
  end

  def pick(weights)
    target = @random.rand(weights.values.sum)
    weights.each do |key, weight|
      return key if target < weight

      target -= weight
    end
  end
end
