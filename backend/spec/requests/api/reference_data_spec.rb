require "rails_helper"

RSpec.describe "Reference data API", type: :request do
  it "returns countries, departments with titles, and the fixed rates" do
    get "/api/reference_data"

    body = response.parsed_body
    expect(body["countries"]).to include({ "code" => "IN", "name" => "India", "currency" => "INR" })
    expect(body["departments"]).to include({ "name" => "Finance",
                                             "job_titles" => [ "Financial Analyst", "Finance Manager" ] })
    expect(body["exchange_rates"]).to include("reporting_currency" => "USD", "as_of" => "2026-01-01")
    expect(body.dig("exchange_rates", "usd_per_unit", "GBP")).to eq("1.27")
  end
end
