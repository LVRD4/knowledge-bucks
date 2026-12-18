# Knowledge Bucks

A financial literacy app for kids, managed by parents. Kids work through money lessons and quizzes to earn K-Bucks, a practice currency, and spend them on real rewards their parents set up and approve.

## Features
- **Curriculum:** 5 levels, 20 lessons, and 141 questions, with a capstone quiz closing each level
- **Kid experience:** learning roadmap, lessons, quizzes, a K-Bucks wallet, and reward requests
- **Parent dashboard:** child profiles, rewards, approval of reward requests, and progress insights
- **Security:** Supabase Auth with Postgres row-level security, so each parent sees only their own family's data

## Stack
- Next.js App Router (`next@16`), TypeScript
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
