require "rails_helper"

RSpec.describe "Frontend fallback", type: :request do
  let(:index_html) { Rails.root.join("tmp/spec-spa/index.html") }

  before do
    FileUtils.mkdir_p(index_html.dirname)
    File.write(index_html, "<!doctype html><title>App</title>")
    stub_const("FrontendController::INDEX_HTML", index_html)
  end

  after { FileUtils.rm_rf(index_html.dirname) }

  it "does not serve the app for unknown API paths" do
    get "/api/nope", headers: { "Accept" => "text/html" }

    expect(response).to have_http_status(:not_found)
  end

  it "serves index.html, uncached, for client-side routes" do
    get "/employees/42", headers: { "Accept" => "text/html" }

    expect(response).to have_http_status(:ok)
    expect(response.body).to include("<title>App</title>")
    expect(response.headers["Cache-Control"]).to eq("no-cache")
  end
end
