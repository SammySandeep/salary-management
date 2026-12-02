# Answers "how do we pay people?": headcount and min / max / average / median
# salary per country, department or job title, for an optionally filtered slice
# of the organisation. All aggregation happens in PostgreSQL.
#
# Currency rule: amounts are only comparable within one currency. So figures
# stay in local currency when grouping by country or when a single country is
# selected; otherwise every salary is converted to USD at the fixed rates first.
class SalaryInsights
  GROUPINGS = {
    "country" => "employees.country_code",
    "department" => "employees.department",
    "job_title" => "employees.job_title"
  }.freeze

  class InvalidGrouping < ArgumentError; end

  def self.call(...)
    new(...).call
  end

  def initialize(group_by:, filters: {})
    @group_by = group_by.to_s
    raise InvalidGrouping, "group_by must be one of #{GROUPINGS.keys.join(', ')}" unless GROUPINGS.key?(@group_by)

    @filters = filters.to_h.symbolize_keys.slice(:country, :department, :job_title)
  end

  def call
    {
      group_by: @group_by,
      currency_mode: local_currency? ? "local" : "usd",
      exchange_rates_as_of: ExchangeRates::AS_OF,
      summary: summary,
      groups: groups
    }
  end

  private

  def scope
    Employee.with_fx.filtered(**@filters)
  end

  def local_currency?
    @group_by == "country" || @filters[:country].present?
  end

  def amount_sql
    local_currency? ? "employees.annual_salary_cents" : Employee::USD_SALARY_SQL
  end

  def groups
    column = GROUPINGS.fetch(@group_by)
    rows = scope.group(Arel.sql(column)).order(Arel.sql(column)).pluck(Arel.sql(column), *aggregate_sql(amount_sql))

    rows.map do |key, headcount, min, max, avg, median|
      {
        key: key,
        label: label_for(key),
        currency: currency_for(key),
        headcount: headcount,
        min_cents: min,
        max_cents: max,
        average_cents: avg,
        median_cents: median
      }
    end
  end

  # Organisation-wide figures for the current filters, always in USD.
  def summary
    headcount, countries, total, median = scope.pick(
      Arel.sql("COUNT(*)"),
      Arel.sql("COUNT(DISTINCT employees.country_code)"),
      Arel.sql("CAST(ROUND(COALESCE(SUM(#{Employee::USD_SALARY_SQL}), 0)) AS bigint)"),
      Arel.sql(median_sql(Employee::USD_SALARY_SQL))
    )

    {
      headcount: headcount,
      countries: countries,
      total_annual_cost_usd_cents: total,
      median_usd_cents: median
    }
  end

  def aggregate_sql(amount)
    [
      "COUNT(*)",
      "CAST(ROUND(MIN(#{amount})) AS bigint)",
      "CAST(ROUND(MAX(#{amount})) AS bigint)",
      "CAST(ROUND(AVG(#{amount})) AS bigint)",
      median_sql(amount)
    ].map { |sql| Arel.sql(sql) }
  end

  def median_sql(amount)
    "CAST(ROUND(percentile_cont(0.5) WITHIN GROUP (ORDER BY #{amount})) AS bigint)"
  end

  def label_for(key)
    @group_by == "country" ? Country.find(key)&.name || key : key
  end

  def currency_for(key)
    return ExchangeRates::REPORTING_CURRENCY unless local_currency?

    country_code = @group_by == "country" ? key : @filters[:country].to_s.upcase
    Country.find(country_code)&.currency
  end
end
