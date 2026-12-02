# How AI was used

I used an agentic coding assistant (Claude Code, in VS Code) throughout. I used it to move faster,
while keeping the decisions, review and verification with me.

## Workflow

1. **Clarify before building.** I asked the assistant to read the brief and list ambiguities. I turned
   these into 11 questions for the hiring team (reporting expectations, currency handling, auth,
   SQLite on free hosting and so on). I proceeded on stated assumptions while waiting, then updated them
   from the answers.
2. **Requirements first.** I drafted the one-page `REQUIREMENTS.md`, including what's left out and why,
   and committed it before any code.
3. **Small, vertical slices.** Each step was prompted as a bounded task with an explicit definition of
   done, and committed separately:
   model → seeder → query and insights services → API → UI → deployment → docs.
   Every slice had to pass `rspec`/`rubocop` (backend) or `vitest`/`eslint`/`tsc` (frontend) before
   committing.
4. **Verify against reality, not just tests.** After unit tests, I checked behaviour against the real
   10,000-row dataset (distribution sanity checks, query timings) and ran the production Docker image
   against an empty database to check that first boot migrates and seeds.

## Representative prompts

- *"Read the assessment and list everything ambiguous enough that a wrong guess would change the design.
  For each, propose the most likely answer so I can build on it while waiting."*
- *"Design the Employee model for multi-country salaries. Constraints: money as integer minor units,
  currency must never be inconsistent with country, reporting groups must not fragment on typos."*
- *"Write a seeder for 10,000 employees that is realistic (weighted countries and departments, salary
  bands per title, country pay factors) and fully deterministic. Prove determinism with a spec."*
- *"Insights must never aggregate across currencies. Propose the rule, implement it in SQL with medians,
  and test odd- and even-sized medians and the USD conversion with hand-computed numbers."*
- *"Package the app as one Docker image for a free host. index.html must not be cached for a year."*

## Where human judgement changed the output

- **Currency rule.** The first idea was to always convert to USD. I chose local currency within a
  country, because that's how an HR manager actually reasons about pay there, and USD only across
  countries.
- **Salary sorting.** Sorting raw amounts would rank every INR salary above every USD one, so sorting
  uses the USD equivalent, with a spec to prove it.
- **PostgreSQL over SQLite**, because of ephemeral free-tier disks (raised as a question, then decided).
- **Fixed job catalog** instead of free-text titles, to keep reporting groups clean (trade-off noted in
  `docs/ARCHITECTURE.md`).
- **Safe seeding.** `db:seed` refuses to wipe existing data unless `RESEED=1`, so a redeploy can't
  erase HR edits.

## Issues caught during verification

| Issue | How it surfaced | Fix |
|---|---|---|
| `json` 3.x breaks Rails 8.0 JSON rendering (`quirks_mode`) | Every request spec failed | Pinned `json ~> 2.9`, with a comment explaining why |
| A constant referenced inside a `Data.define` block resolved lexically | Model specs failed | Switched to class syntax |
| Testing Library DOM leaked between tests | Duplicate elements in UI tests | Explicit `cleanup` in the Vitest setup |
| `ARG` declared after the first `FROM` in the multi-stage Dockerfile | Docker build failed | Moved `ARG` before the first stage |
| `index.html` would have inherited year-long cache headers | Reviewing the production config | Served via a controller with `no-cache`; spec added |
| Port 3000 already in use locally | Smoke test | `API_URL` override for the Vite proxy |
