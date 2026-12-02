require "rails_helper"

RSpec.describe SalaryInsights do
  def employee(country:, salary:, department: "Engineering", job_title: "Software Engineer")
    create(:employee, country_code: country, annual_salary_cents: salary * 100,
                      department: department, job_title: job_title)
  end

  def group(result, key)
    result[:groups].find { |row| row[:key] == key }
  end

  it "rejects an unknown grouping" do
    expect { described_class.call(group_by: "salary; DROP TABLE") }.to raise_error(SalaryInsights::InvalidGrouping)
  end

  it "returns empty groups and a zero summary when nobody matches" do
    result = described_class.call(group_by: "department", filters: { country: "SG" })

    expect(result[:groups]).to eq([])
    expect(result[:summary]).to include(headcount: 0, total_annual_cost_usd_cents: 0, median_usd_cents: nil)
  end

  describe "grouping by country" do
    before do
      employee(country: "US", salary: 100_000)
      employee(country: "US", salary: 120_000)
      employee(country: "US", salary: 200_000)
      employee(country: "IN", salary: 2_000_000)
      employee(country: "IN", salary: 3_000_000)
    end

    let(:result) { described_class.call(group_by: "country") }

    it "reports each country in its local currency" do
      expect(result[:currency_mode]).to eq("local")
      expect(group(result, "IN")).to include(label: "India", currency: "INR")
    end

    it "computes headcount, min, max, average and an odd-sized median" do
      expect(group(result, "US")).to include(
        headcount: 3, min_cents: 100_000_00, max_cents: 200_000_00,
        average_cents: 140_000_00, median_cents: 120_000_00
      )
    end

    it "computes an even-sized median as the midpoint" do
      expect(group(result, "IN")[:median_cents]).to eq(2_500_000_00)
    end

    it "summarises the whole organisation in USD" do
      # 420,000 USD + 5,000,000 INR × 0.012 = 60,000 USD
      expect(result[:summary]).to include(headcount: 5, countries: 2, total_annual_cost_usd_cents: 480_000_00)
    end
  end

  describe "grouping across countries" do
    before do
      employee(country: "US", salary: 100_000)
      employee(country: "GB", salary: 100_000) # 127,000 USD
      employee(country: "GB", salary: 50_000, department: "Sales", job_title: "Account Executive")
    end

    it "converts to USD before aggregating so currencies are never mixed" do
      result = described_class.call(group_by: "department")

      expect(result[:currency_mode]).to eq("usd")
      expect(group(result, "Engineering")).to include(
        currency: "USD", headcount: 2, min_cents: 100_000_00, max_cents: 127_000_00, median_cents: 113_500_00
      )
    end

    it "stays in local currency when a single country is selected" do
      result = described_class.call(group_by: "department", filters: { country: "GB" })

      expect(result[:currency_mode]).to eq("local")
      expect(group(result, "Engineering")).to include(currency: "GBP", median_cents: 100_000_00)
    end

    it "applies department and job title filters" do
      result = described_class.call(group_by: "country", filters: { job_title: "Account Executive" })

      expect(result[:groups].map { |row| row[:key] }).to eq(%w[GB])
    end
  end
end
