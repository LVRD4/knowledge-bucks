import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { rewards } from "@/lib/db/schema";

const createRewardSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(255),
  cost: z.number().int().positive().max(100000),
  isActive: z.boolean().optional(),
});

export async function GET(request: Request) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const url = new URL(request.url);
  const activeParam = url.searchParams.get("active");

  const whereClause =
    activeParam === "true"
      ? and(
          eq(rewards.parentUserId, auth.context.userId),
          eq(rewards.isActive, true)
        )
      : eq(rewards.parentUserId, auth.context.userId);

  const list = await getDb().query.rewards.findMany({
    where: whereClause,
    orderBy: [asc(rewards.cost), desc(rewards.createdAt)],
  });

  return ok({ rewards: list });
}

export async function POST(request: Request) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const body = await request.json().catch(() => null);
  const parsed = createRewardSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Invalid reward payload.", parsed.error.flatten());
  }

  const [reward] = await getDb()
    .insert(rewards)
    .values({
      parentUserId: auth.context.userId,
      name: parsed.data.name,
      description: parsed.data.description,
      cost: parsed.data.cost,
      isActive: parsed.data.isActive ?? true,
    })
    .returning();

  return ok({ reward }, { status: 201 });
}
