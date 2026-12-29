import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { ok, fail } from "@/lib/api/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const payloadSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);

  if (!parsed.success) {
    return fail(400, "Invalid sign-in payload.", parsed.error.flatten());
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return fail(401, "Invalid email or password.");
  }

  const profile = await getDb().query.profiles.findFirst({
    where: eq(profiles.userId, data.user.id),
  });

  if (!profile || profile.role !== "parent") {
    await supabase.auth.signOut();
    return fail(403, "Only parent accounts can sign in.");
  }

  return ok({
    userId: data.user.id,
    email: data.user.email,
    role: profile.role,
    fullName: profile.fullName,
  });
}
