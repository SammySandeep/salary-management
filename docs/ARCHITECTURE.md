# Architecture and design notes

## Shape of the system

```mermaid
flowchart LR
  HR[HR Manager's browser] -->|HTML + JS| Rails
  HR -->|JSON /api/*| Rails
  subgraph Container [One Docker image]
    Rails[Rails 8 API] --> SPA[React build<br/>index.html + hashed assets]
    Rails --> Q[EmployeesQuery]
    Rails --> S[SalaryInsights]
    Q --> M[Employee model]
    S --> M
    M --> C[Country / JobCatalog / ExchangeRates<br/>fixed reference data in code]
  end
  M --> PG[(PostgreSQL)]
```

One deployable: Rails serves both the JSON API and the built React app. That means one URL, no CORS
and a single free-tier service to keep alive.

## Backend layout

| Piece | Responsibility |
|---|---|
| `Employee` | Validation, normalisation, currency derived from country; `filtered`, `search` and `with_fx` scopes |
| `Country`, `JobCatalog`, `ExchangeRates` | Fixed reference data in code. It's versioned, reviewable and the single source of truth for validation and the UI dropdowns. |
| `EmployeesQuery` | Directory listing: filters, escaped search, whitelisted sorting, pagination |
| `SalaryInsights` | Grouped min, max, average and median, computed in SQL |
| `EmployeeSeeder` | Deterministic generator for realistic data, inserted in batches with `insert_all` |
| `Api::*Controller` | Thin HTTP layer: parse params, call a query or service, render JSON, map errors to 400/404/422 |

## Key decisions and trade-offs

**Currency is never mixed in one aggregate.** Averaging INR and USD gives a meaningless number. Figures stay
in local currency when grouped by country or filtered to one country. Otherwise each salary is converted
to USD *before* aggregating, and the UI labels which mode is shown. Salary sorting in the directory uses
the USD equivalent for the same reason.

**Fixed exchange rates, joined in SQL.** The rate table is an inline `VALUES` list built from
`ExchangeRates`, so conversion happens inside the aggregate query and there's no second copy of the rates in the
database to keep in sync. The trade-off is that changing rates means a code change. That's deliberate: it
keeps reports reproducible.

**Reference data in code, not tables.** Countries, departments and job titles are short, rarely changing
lists. Keeping them in code makes validation strict, so a typo like "Sr Engineer" can't split a reporting group. The
trade-off is that HR can't add a job title without a deploy. A managed `job_titles` table is the natural
next step if that becomes common.

**PostgreSQL over SQLite.** SQLite was allowed, but free hosts often have ephemeral disks, and a wiped
database during review would be the worst failure. PostgreSQL also has `percentile_cont` for exact medians.

**Money as integer minor units.** `annual_salary_cents` is a `bigint` with a `> 0` check constraint. The
API sends and receives minor units. The UI converts typed text with string parsing (`toMinorUnits`), never
float maths.

**Hard delete.** Requirements keep only current salary, so soft delete and audit were left out
deliberately (see `REQUIREMENTS.md`). The UI asks for confirmation before deleting.

## Performance

At 10,000 rows on a laptop:

| Operation | Time |
|---|---|
| Seed 10,000 employees (`insert_all`, batches of 1,000) | ~0.8 s |
| Insights by department or job title | ~16–20 ms |
| Insights by country (includes first-query warm-up) | ~60 ms |
| Directory page, salary-sorted, with search | ~16 ms |

Everything is filtered, sorted, paginated and aggregated in the database; the API never loads all rows.
The filtered columns (`country_code`, `department`, `job_title`) and `full_name` are indexed. At much
larger scale, the next steps would be a `pg_trgm` index for substring search and keyset pagination for
deep pages.

## Testing approach

- **Backend (RSpec, 58 examples, ~0.3 s):** model rules, the seeder's determinism and validity, query
  filtering, sorting and escaping, insights maths (odd and even medians, USD conversion, filter-driven
  currency mode), and request specs for every endpoint, including 400, 404 and 422 paths.
- **Frontend (Vitest + Testing Library, 20 tests, ~1 s):** money parsing and formatting, the API client's
  error handling, form validation and payload, filter dependencies, and currency-aware table rendering.
- Tests use real PostgreSQL rather than mocks for anything SQL-dependent, because the medians and currency
  conversion are what need proving.
