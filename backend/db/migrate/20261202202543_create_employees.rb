class CreateEmployees < ActiveRecord::Migration[8.0]
  def change
    create_table :employees do |t|
      t.string :employee_code, null: false
      t.string :full_name, null: false
      t.string :job_title, null: false
      t.string :department, null: false
      t.string :country_code, null: false, limit: 2
      t.string :currency, null: false, limit: 3
      # Money is stored as integer minor units (e.g. cents), never as floats.
      t.bigint :annual_salary_cents, null: false
      t.date :hire_date, null: false

      t.timestamps
    end

    add_index :employees, :employee_code, unique: true
    add_index :employees, :country_code
    add_index :employees, :department
    add_index :employees, :job_title
    add_index :employees, :full_name

    add_check_constraint :employees, "annual_salary_cents > 0", name: "employees_salary_positive"
  end
end
