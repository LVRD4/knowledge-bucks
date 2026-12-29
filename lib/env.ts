import { z } from "zod";

const schema = z.object({
  supabaseUrl: z.url(),
  supabasePublishableKey: z.string().min(1),
  supabaseServiceRoleKey: z.string().min(1).optional(),
  databaseUrl: z.string().min(1),
});

const read = () => ({
  supabaseUrl:
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL,
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.SUPABASE_ANON_KEY,
  supabaseServiceRoleKey:
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY,
  databaseUrl:
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_PRISMA_URL,
});

let cached: z.infer<typeof schema> | undefined;

/** Checked on first use, not on import, so the game builds and runs without Supabase. */
export function getEnv() {
  return (cached ??= schema.parse(read()));
}

/** False when the Supabase settings are missing or invalid. */
export function isBackendConfigured() {
  return cached !== undefined || schema.safeParse(read()).success;
}
