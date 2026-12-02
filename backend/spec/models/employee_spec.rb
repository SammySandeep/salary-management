require "rails_helper"

RSpec.describe Employee do
  describe "validations" do
    it "rejects a missing full name" do
      employee = build(:employee, full_name: "  ")

      expect(employee).not_to be_valid
      expect(employee.errors[:full_name]).to include("can't be blank")
    end

    it "rejects a duplicate employee code, ignoring case and whitespace" do
      create(:employee, employee_code: "EMP-00001")
      duplicate = build(:employee, employee_code: " emp-00001 ")

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:employee_code]).to include("has already been taken")
    end

    it "rejects an unsupported country" do
      employee = build(:employee, country_code: "BR")

      expect(employee).not_to be_valid
      expect(employee.errors[:country_code]).to include("is not a supported country")
    end

    it "rejects an unknown department" do
      employee = build(:employee, department: "Legal")

      expect(employee).not_to be_valid
      expect(employee.errors[:department]).to include("is not a known department")
    end

    it "rejects a job title from a different department" do
      employee = build(:employee, department: "Sales", job_title: "Software Engineer")

      expect(employee).not_to be_valid
      expect(employee.errors[:job_title]).to include("does not belong to the Sales department")
    end

    it "rejects a zero or negative salary" do
      expect(build(:employee, annual_salary_cents: 0)).not_to be_valid
      expect(build(:employee, annual_salary_cents: -1)).not_to be_valid
    end

    it "rejects a hire date in the future" do
      employee = build(:employee, hire_date: Date.current + 1)

      expect(employee).not_to be_valid
      expect(employee.errors[:hire_date]).to include("can't be in the future")
    end

    it "accepts a complete, consistent record" do
      expect(build(:employee)).to be_valid
    end
  end

  describe "currency" do
    it "is derived from the country, ignoring any value supplied" do
      employee = create(:employee, country_code: "in", currency: "USD")

      expect(employee.country_code).to eq("IN")
      expect(employee.currency).to eq("INR")
    end

    it "follows the country when the country changes" do
      employee = create(:employee, country_code: "US")

      employee.update!(country_code: "DE")

      expect(employee.currency).to eq("EUR")
    end
  end

  describe "normalisation" do
    it "upcases the employee code and squishes the name" do
      employee = create(:employee, employee_code: " emp-42 ", full_name: "  Grace   Hopper ")

      expect(employee.employee_code).to eq("EMP-42")
      expect(employee.full_name).to eq("Grace Hopper")
    end
  end
end
