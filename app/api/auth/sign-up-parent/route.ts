import { z } from "zod";
import { getDb } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { ok, fail } from "@/lib/api/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const payloadSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);

  if (!parsed.success) {
    return fail(400, "Invalid parent sign-up payload.", parsed.error.flatten());
  }

  const supabase = await createSupabaseServerClient();
  const { fullName, email, password } = parsed.data;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: "parent",
      },
    },
  });

  if (error) {
    return fail(400, error.message);
  }

  if (!data.user) {
    return fail(500, "Unable to create parent account.");
  }

  await getDb()
    .insert(profiles)
    .values({
      userId: data.user.id,
      role: "parent",
      fullName,
    })
    .onConflictDoUpdate({
      target: profiles.userId,
      set: {
        role: "parent",
        fullName,
        updatedAt: new Date(),
      },
    });

  return ok({
    userId: data.user.id,
    email: data.user.email,
    emailConfirmationRequired: !data.session,
  });
}
