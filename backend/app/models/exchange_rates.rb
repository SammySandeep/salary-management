# Fixed, versioned exchange rates used only for cross-country comparisons.
#
# Rates are deliberately static: reports must be reproducible, so the same data
# always produces the same USD figures. To update them, change the table and
# AS_OF together in one commit.
module ExchangeRates
  REPORTING_CURRENCY = "USD".freeze
  AS_OF = Date.new(2026, 1, 1)

  # USD value of one unit of each currency.
  USD_PER_UNIT = {
    "USD" => BigDecimal("1"),
    "INR" => BigDecimal("0.012"),
    "GBP" => BigDecimal("1.27"),
    "EUR" => BigDecimal("1.08"),
    "CAD" => BigDecimal("0.73"),
    "AUD" => BigDecimal("0.66"),
    "SGD" => BigDecimal("0.74")
  }.freeze

  class UnknownCurrency < StandardError; end

  module_function

  def rate_for(currency)
    USD_PER_UNIT.fetch(currency) { raise UnknownCurrency, "No fixed rate for #{currency.inspect}" }
  end

  def to_usd_cents(amount_cents, currency)
    (amount_cents * rate_for(currency)).round
  end

  # The rate table as an inline SQL VALUES list, so conversions can happen
  # inside aggregate queries without a separate rates table to keep in sync.
  def values_sql
    connection = ActiveRecord::Base.connection
    rows = USD_PER_UNIT.map do |currency, rate|
      "(#{connection.quote(currency)}, CAST(#{connection.quote(rate.to_s('F'))} AS numeric))"
    end
    "VALUES #{rows.join(', ')}"
  end
end
