require "rails_helper"

RSpec.describe EmployeesQuery do
  def codes(result)
    result.records.map(&:employee_code)
  end

  describe "pagination" do
    before { 5.times { |i| create(:employee, employee_code: "E#{i}", full_name: "Person #{i}") } }

    it "falls back to page 1 for a missing or invalid page" do
      expect(described_class.call(page: "abc").page).to eq(1)
      expect(described_class.call(page: -3).page).to eq(1)
    end

    it "caps per_page at the maximum" do
      expect(described_class.call(per_page: 10_000).per_page).to eq(EmployeesQuery::MAX_PER_PAGE)
    end

    it "returns the requested page and totals" do
      result = described_class.call(page: 2, per_page: 2)

      expect(codes(result)).to eq(%w[E2 E3])
      expect(result.total_count).to eq(5)
      expect(result.total_pages).to eq(3)
    end
  end

  describe "filtering and search" do
    before do
      create(:employee, employee_code: "US-ENG", full_name: "Alice Smith", country_code: "US")
      create(:employee, employee_code: "IN-SAL", full_name: "Bala Iyer", country_code: "IN",
                        department: "Sales", job_title: "Account Executive")
      create(:employee, employee_code: "IN-ENG", full_name: "Chitra Rao", country_code: "IN")
    end

    it "treats LIKE wildcards in the search term literally" do
      expect(described_class.call(q: "%").total_count).to eq(0)
    end

    it "combines filters" do
      expect(codes(described_class.call(country: "in", department: "Engineering"))).to eq(%w[IN-ENG])
    end

    it "searches name and employee code case-insensitively" do
      expect(codes(described_class.call(q: "iyer"))).to eq(%w[IN-SAL])
      expect(codes(described_class.call(q: "us-eng"))).to eq(%w[US-ENG])
    end
  end

  describe "sorting" do
    it "falls back to name order for an unknown sort column" do
      create(:employee, employee_code: "B", full_name: "Bob")
      create(:employee, employee_code: "A", full_name: "Alice")

      expect(codes(described_class.call(sort: "DROP TABLE employees"))).to eq(%w[A B])
    end

    it "sorts salaries by their USD equivalent, not raw amounts across currencies" do
      create(:employee, employee_code: "INR", country_code: "IN", annual_salary_cents: 5_000_000_00) # ≈ $60k
      create(:employee, employee_code: "USD", country_code: "US", annual_salary_cents: 100_000_00)

      expect(codes(described_class.call(sort: "annual_salary", direction: "desc"))).to eq(%w[USD INR])
    end
  end
end
