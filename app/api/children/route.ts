import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { children } from "@/lib/db/schema";

const createChildSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  age: z.number().int().min(5).max(18).optional(),
  learningLevel: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

export async function GET() {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const rows = await getDb().query.children.findMany({
    where: eq(children.parentUserId, auth.context.userId),
    orderBy: [desc(children.createdAt)],
  });

  return ok({ children: rows });
}

export async function POST(request: Request) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const body = await request.json().catch(() => null);
  const parsed = createChildSchema.safeParse(body);

  if (!parsed.success) {
    return fail(400, "Invalid child profile payload.", parsed.error.flatten());
  }

  const [child] = await getDb()
    .insert(children)
    .values({
      parentUserId: auth.context.userId,
      displayName: parsed.data.displayName,
      age: parsed.data.age,
      learningLevel: parsed.data.learningLevel ?? "beginner",
    })
    .returning();

  return ok({ child }, { status: 201 });
}
