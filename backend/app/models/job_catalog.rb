# The departments and job titles salaries are reported against.
#
# These are a fixed list rather than free text on purpose: grouping salaries by
# job title is only meaningful if "Sr. Engineer" and "Senior Engineer" can't both
# exist. Adding a title is a one-line change here.
module JobCatalog
  TITLES_BY_DEPARTMENT = {
    "Engineering" => [ "Software Engineer", "Senior Software Engineer", "Staff Engineer",
                       "Engineering Manager", "QA Engineer" ],
    "Product" => [ "Product Manager", "Senior Product Manager" ],
    "Design" => [ "Product Designer", "Senior Product Designer" ],
    "Sales" => [ "Sales Development Representative", "Account Executive", "Sales Manager" ],
    "Marketing" => [ "Marketing Specialist", "Marketing Manager" ],
    "Customer Support" => [ "Support Specialist", "Support Team Lead" ],
    "Finance" => [ "Financial Analyst", "Finance Manager" ],
    "People" => [ "HR Generalist", "HR Business Partner" ]
  }.freeze

  module_function

  def departments
    TITLES_BY_DEPARTMENT.keys
  end

  def job_titles
    TITLES_BY_DEPARTMENT.values.flatten
  end

  def titles_for(department)
    TITLES_BY_DEPARTMENT.fetch(department, [])
  end
end
