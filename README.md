# ACME Salary Management

A web app for an HR Manager to maintain salary records for 10,000 employees across 8 countries, and to
answer "how do we pay people?": min, median, average and max salary by country, department or job
title, with filters.

**Live app:** https://salary-management-4mpi.onrender.com (free tier: the first request after ~15 idle
minutes can take ~50 s while the instance wakes up) · **Demo video:** _add link_

## What's inside

- **Insights:** headcount, median and total salary cost, plus a per-group table with range bars. Amounts
  stay in local currency within a country; cross-country views convert to USD at fixed, dated rates and
  say so.
- **Employees:** a server-side paginated, sortable and searchable directory with filters stored in the URL.
  You can add, edit and delete employees, with validation shown inline.
- **Seed data:** 10,000 realistic, deterministic employees, seeded in under a second.

Read these first:
- [`REQUIREMENTS.md`](REQUIREMENTS.md): scope, what was left out and why.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): design, trade-offs, performance, testing.

## Stack

Ruby 4.0.5 · Rails 8 (API) · PostgreSQL · React 19 + TypeScript (Vite) · MUI + MUI DataGrid ·
TanStack Query · RSpec · Vitest + Testing Library · Docker

```
backend/    Rails API: models, query objects, services, request specs
frontend/   React app: pages, components, API client, tests
docs/       Architecture and design notes
```

## Running locally

Prerequisites: Ruby 4.0.5, Node 20, PostgreSQL 14+.

```bash
# API on :3000
cd backend
bundle install
bin/rails db:setup        # creates, migrates and seeds 10,000 employees
bin/rails server

# UI on :5173 (proxies /api to :3000)
cd frontend
npm install
npm run dev               # if :3000 is busy: API_URL=http://localhost:3100 npm run dev
```

Reseed from scratch with `RESEED=1 bin/rails db:seed`. Seeding never wipes existing data without it.

## Tests

```bash
cd backend && bundle exec rspec && bundle exec rubocop
cd frontend && npm test && npm run lint
```

## Deploying

The root `Dockerfile` builds the React app and serves it from Rails, so the whole app runs as one service.

1. Create a free PostgreSQL database (for example on Neon) and copy its connection string.
2. On Render, create a **Blueprint** from this repo (`render.yaml`) and set `DATABASE_URL`.
3. On first boot the container runs migrations and seeds the 10,000 employees.

To run the image yourself:

```bash
docker build -t salary-management .
docker run -p 3000:3000 -e DATABASE_URL=postgres://... -e SECRET_KEY_BASE=$(openssl rand -hex 64) salary-management
```
