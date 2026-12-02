# Salary Management — Requirements

## Goal
ACME's HR team manages salary data for 10,000 employees across several countries in spreadsheets. This
tool gives the HR Manager one web app to **maintain employee salary records** and **answer "how do we pay
people?"**, for example by country, department or job title, without exporting data to Excel.

**Persona:** a single HR Manager. They are comfortable with spreadsheets, want answers quickly and need to
trust the numbers.

## Scope and features

**1. Employee directory**
- Server-side paginated list of all 10,000 employees, with search by name or employee code.
- Filters by country, department and job title, which can be combined. Sorting by name, salary and hire
  date.

**2. Manage employees**
- Create, view, edit and delete an employee.
- Fields: full name, employee code (unique), job title, department, country, annual gross base salary and
  hire date.
- Currency is **derived from country** (one currency per country) rather than entered, so a salary can't
  be recorded in the wrong currency.
- Validation: required fields, unique employee code, salary greater than zero, and no future hire dates.
  Errors are shown next to the relevant field.

**3. Salary insights**
- Headcount, **minimum, maximum, average and median** salary, grouped by **country, department or job
  title**. The directory filters also apply here (for example, Engineering salaries by country).
- **Currency handling:** figures within a single country are shown in local currency. Comparisons across
  countries are converted to **USD using a fixed, versioned rate table**, and the UI labels every
  converted value. The figures are deterministic and reproducible, with no hidden exchange-rate drift.
- An organisation overview shows total headcount, number of countries and total annual salary cost in
  USD.

**4. Data**
- A deterministic seed script creates 10,000 realistic employees spread across about 8 countries, about 8
  departments and realistic salary bands for each country and job title. Running it again produces the
  same data.

## Deliberately left out, and why

| Left out | Reason |
|---|---|
| Login and roles | There is one persona, and the brief says login isn't required. Authentication is the **first** thing to add before real use. |
| Salary history and audit trail | The brief only requires current salary. History needs an effective-dated model, which adds work without changing any of the questions above. |
| Bonuses and allowances | The brief specifies annual gross base salary only. |
| Excel/CSV import and export | Optional. Import needs careful validation and error reporting to be trustworthy, and a half-built version would hurt that trust. CSV export is the first stretch goal. |
| Pay-equity analysis | Sensitive attributes are explicitly not needed, and doing this properly needs more data and care. |
| Payroll, tax and deductions | Out of scope per the brief. This is a reporting and management tool, not a payroll system. |
| Live exchange rates | Rates that change would make reports non-reproducible. A fixed table is a deliberate choice, not a shortcut. |
| Soft delete, bulk edit, internationalisation | Useful later, but they don't help answer the core questions. |

## Key decisions and assumptions
- **Stack:** a Ruby on Rails API, a React frontend and **PostgreSQL**. SQLite would be allowed, but
  free-tier hosts often wipe local disks on redeploy, which would put the live data at risk. PostgreSQL
  also calculates medians in the database (`percentile_cont`).
- **Performance:** all filtering, pagination and aggregation run in SQL, with indexes on the
  country, department and job-title columns. Nothing loads all 10,000 rows into memory.
- **Money:** stored as integer minor units with a currency code. No floating-point values for money.
- All data is synthetic, and each employee has exactly one active salary.

## Success criteria
- The live public URL shows insights and lets the HR Manager edit an employee. A changed salary appears
  in the insights immediately.
- The median is correct for both odd- and even-sized groups, and every converted figure is labelled.
- Fast, deterministic tests cover validations, salary statistics, currency conversion and the API
  endpoints.
