require "rails_helper"

RSpec.describe "Employees API", type: :request do
  let(:valid_attributes) do
    { employee_code: "EMP-90001", full_name: "Grace Hopper", department: "Engineering",
      job_title: "Staff Engineer", country_code: "GB", annual_salary_cents: 150_000_00, hire_date: "2021-03-15" }
  end

  describe "GET /api/employees" do
    it "returns a page of employees with pagination meta" do
      create(:employee, full_name: "Ada Lovelace", country_code: "GB", annual_salary_cents: 100_000_00)

      get "/api/employees", params: { country: "GB", per_page: 10 }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["meta"]).to include("page" => 1, "per_page" => 10, "total_count" => 1)
      expect(response.parsed_body["data"].first).to include(
        "full_name" => "Ada Lovelace", "country_name" => "United Kingdom", "currency" => "GBP",
        "annual_salary_cents" => 100_000_00, "annual_salary_usd_cents" => 127_000_00
      )
    end
  end

  describe "GET /api/employees/:id" do
    it "returns 404 for an unknown employee" do
      get "/api/employees/0"

      expect(response).to have_http_status(:not_found)
    end

    it "returns the employee" do
      employee = create(:employee)

      get "/api/employees/#{employee.id}"

      expect(response.parsed_body.dig("data", "employee_code")).to eq(employee.employee_code)
    end
  end

  describe "POST /api/employees" do
    it "returns 400 when the employee payload is missing" do
      post "/api/employees", params: {}, as: :json

      expect(response).to have_http_status(:bad_request)
    end

    it "returns 422 with field errors for invalid data" do
      post "/api/employees", params: { employee: valid_attributes.merge(full_name: "", annual_salary_cents: 0) },
                             as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"].keys).to include("full_name", "annual_salary_cents")
    end

    it "ignores a client-supplied currency" do
      post "/api/employees", params: { employee: valid_attributes.merge(currency: "USD") }, as: :json

      expect(response.parsed_body.dig("data", "currency")).to eq("GBP")
    end

    it "creates the employee" do
      expect do
        post "/api/employees", params: { employee: valid_attributes }, as: :json
      end.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
    end
  end

  describe "PATCH /api/employees/:id" do
    let(:employee) { create(:employee, annual_salary_cents: 100_000_00) }

    it "returns 422 for invalid changes" do
      patch "/api/employees/#{employee.id}", params: { employee: { annual_salary_cents: -5 } }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(employee.reload.annual_salary_cents).to eq(100_000_00)
    end

    it "updates the salary" do
      patch "/api/employees/#{employee.id}", params: { employee: { annual_salary_cents: 110_000_00 } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(employee.reload.annual_salary_cents).to eq(110_000_00)
    end
  end

  describe "DELETE /api/employees/:id" do
    it "returns 404 for an unknown employee" do
      delete "/api/employees/0"

      expect(response).to have_http_status(:not_found)
    end

    it "deletes the employee" do
      employee = create(:employee)

      delete "/api/employees/#{employee.id}"

      expect(response).to have_http_status(:no_content)
      expect(Employee.exists?(employee.id)).to be(false)
    end
  end
end
