# Knowledge Bucks

Knowledge Bucks is a parent-managed financial literacy app.  
Parents authenticate with Supabase, create child profiles, manage rewards, and review reward requests.

## Stack
- Next.js App Router (`next@16`)
- Supabase Auth + Postgres
- Drizzle ORM + Drizzle Kit migrations

## Local setup
1. Copy `.env.example` to `.env` and fill real values.
2. Run:
   ```bash
   npm install
   npm run db:migrate
   npm run curriculum:sql
   npm run dev
   ```
3. Apply curriculum seed with your preferred SQL client:
   ```bash
   psql "$POSTGRES_URL" -f supabase/seed-curriculum.sql
   ```

## Database + API docs
- API contract: `docs/api-contract.md`
- Database workflow: `docs/database-workflow.md`

## Curriculum Content Layout
```text
Source of truth:
- src/types/curriculum.ts
- src/lib/curriculum/seed-data.ts

Database model (normalized):
- curriculum_levels
- curriculum_lessons
- curriculum_questions

Generated SQL seed:
- supabase/seed-curriculum.sql

Helpers for loading content:
- src/lib/curriculum/queries.ts
```
