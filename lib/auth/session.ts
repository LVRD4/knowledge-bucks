import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthUserContext = {
  userId: string;
  email: string | null;
  role: "parent" | "child";
  fullName: string;
};

export async function getAuthUserContext(): Promise<AuthUserContext | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const profile = await getDb().query.profiles.findFirst({
    where: eq(profiles.userId, user.id),
  });

  if (!profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    role: profile.role,
    fullName: profile.fullName,
  };
}

export async function requireParentContext() {
  const context = await getAuthUserContext();

  if (!context) {
    return {
      ok: false as const,
      status: 401,
      message: "Authentication required.",
    };
  }

  if (context.role !== "parent") {
    return {
      ok: false as const,
      status: 403,
      message: "Parent access required.",
    };
  }

  return {
    ok: true as const,
    context,
  };
}
