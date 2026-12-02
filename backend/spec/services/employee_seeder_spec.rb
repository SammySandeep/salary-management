require "rails_helper"

RSpec.describe EmployeeSeeder do
  describe "#attributes" do
    it "produces identical data for the same seed" do
      first = described_class.new(count: 50, seed: 7).attributes
      second = described_class.new(count: 50, seed: 7).attributes

      expect(first).to eq(second)
    end

    it "produces different data for a different seed" do
      expect(described_class.new(count: 50, seed: 7).attributes)
        .not_to eq(described_class.new(count: 50, seed: 8).attributes)
    end

    it "assigns sequential, unique employee codes" do
      codes = described_class.new(count: 3).attributes.pluck(:employee_code)

      expect(codes).to eq(%w[EMP-00001 EMP-00002 EMP-00003])
    end

    it "only generates records that pass model validations" do
      described_class.new(count: 200).attributes.each do |attrs|
        expect(Employee.new(attrs)).to be_valid, -> { Employee.new(attrs).errors.full_messages.inspect }
      end
    end

    it "spreads employees across every country and department" do
      rows = described_class.new(count: 2_000).attributes

      expect(rows.pluck(:country_code).uniq).to match_array(Country.codes)
      expect(rows.pluck(:department).uniq).to match_array(JobCatalog.departments)
    end

    it "stores whole-unit, positive salaries in the country's currency" do
      described_class.new(count: 200).attributes.each do |attrs|
        expect(attrs[:annual_salary_cents]).to be_positive
        expect(attrs[:annual_salary_cents] % 100).to eq(0)
        expect(attrs[:currency]).to eq(Country.find(attrs[:country_code]).currency)
      end
    end
  end

  describe ".call" do
    it "inserts the requested number of employees" do
      expect { described_class.call(count: 25) }.to change(Employee, :count).by(25)
    end
  end
end
