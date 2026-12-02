require "rails_helper"

RSpec.describe ExchangeRates do
  it "raises for a currency without a fixed rate" do
    expect { described_class.to_usd_cents(100, "JPY") }.to raise_error(ExchangeRates::UnknownCurrency)
  end

  it "has a rate for every supported country's currency" do
    Country.all.each do |country|
      expect { described_class.rate_for(country.currency) }.not_to raise_error
    end
  end

  it "converts minor units to USD cents, rounding to the nearest cent" do
    expect(described_class.to_usd_cents(100_00, "GBP")).to eq(127_00)
    expect(described_class.to_usd_cents(1, "INR")).to eq(0)
    expect(described_class.to_usd_cents(50_00, "USD")).to eq(50_00)
  end
end
