require "rails_helper"

RSpec.describe "Insights API", type: :request do
  it "returns 400 for an unknown grouping" do
    get "/api/insights", params: { group_by: "salary" }

    expect(response).to have_http_status(:bad_request)
  end

  it "groups by country by default" do
    create(:employee, country_code: "US", annual_salary_cents: 90_000_00)

    get "/api/insights"

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body).to include("group_by" => "country", "currency_mode" => "local")
    expect(response.parsed_body["groups"].first).to include("key" => "US", "median_cents" => 90_000_00)
  end

  it "applies filters" do
    create(:employee, country_code: "US")
    create(:employee, country_code: "DE")

    get "/api/insights", params: { group_by: "department", country: "DE" }

    expect(response.parsed_body.dig("summary", "headcount")).to eq(1)
    expect(response.parsed_body["groups"].first["currency"]).to eq("EUR")
  end
end
