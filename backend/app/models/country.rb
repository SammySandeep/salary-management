# The countries ACME employs people in. Each country pays in exactly one currency,
# so an employee's currency is always derived from their country, never typed in.
class Country < Data.define(:code, :name, :currency)
  def self.all
    ALL
  end

  def self.find(code)
    ALL.find { |country| country.code == code }
  end

  def self.codes
    ALL.map(&:code)
  end

  ALL = [
    new(code: "US", name: "United States", currency: "USD"),
    new(code: "IN", name: "India", currency: "INR"),
    new(code: "GB", name: "United Kingdom", currency: "GBP"),
    new(code: "DE", name: "Germany", currency: "EUR"),
    new(code: "CA", name: "Canada", currency: "CAD"),
    new(code: "FR", name: "France", currency: "EUR"),
    new(code: "AU", name: "Australia", currency: "AUD"),
    new(code: "SG", name: "Singapore", currency: "SGD")
  ].freeze
end
