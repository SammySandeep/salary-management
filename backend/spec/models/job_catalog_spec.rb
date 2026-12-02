require "rails_helper"

RSpec.describe JobCatalog do
  it "returns no titles for an unknown department" do
    expect(described_class.titles_for("Legal")).to eq([])
  end

  it "has unique job titles across departments, so a title implies one department" do
    expect(described_class.job_titles).to eq(described_class.job_titles.uniq)
  end

  it "lists titles per department" do
    expect(described_class.titles_for("Finance")).to eq([ "Financial Analyst", "Finance Manager" ])
  end
end
