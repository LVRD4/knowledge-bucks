# Database Workflow (Supabase + Drizzle)

## 1. Environment
Set at least these variables:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`)
- `SUPABASE_SERVICE_ROLE_KEY` (for admin operations)
- `DATABASE_URL` (or `POSTGRES_URL`)

Use `.env.example` as the template.

## 2. Generate and run migrations
```bash
npm run db:generate
npm run db:migrate
```

## 3. What migrations are included
- `0000_*`: core schema
- `0001_*`: RLS policies + updated_at triggers
- `0002_*`: initial assessment question bank seed
- `0003_*`: curriculum levels, lessons, and questions schema
- `0004_*`: curriculum lesson bonus-rule default fix (`[]`)

## 4. Curriculum seed
Regenerate SQL from TypeScript source:
```bash
npm run curriculum:sql
```

Apply seed in Supabase SQL editor or psql:
```bash
psql "$POSTGRES_URL" -f supabase/seed-curriculum.sql
```

## 5. Drizzle tooling
```bash
npm run db:push
npm run db:studio
```

## 6. Important Supabase note
The schema references `auth.users` as the source of parent auth identities. Do not create or migrate `auth.users` yourself; Supabase owns that table.
