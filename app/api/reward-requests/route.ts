import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { children, rewardRequests, rewards } from "@/lib/db/schema";

const createRequestSchema = z.object({
  childId: z.uuid(),
  rewardId: z.uuid(),
  notes: z.string().trim().max(300).optional(),
});

export async function GET() {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const rows = await getDb()
    .select({
      id: rewardRequests.id,
      status: rewardRequests.status,
      notes: rewardRequests.notes,
      requestedAt: rewardRequests.requestedAt,
      respondedAt: rewardRequests.respondedAt,
      childId: children.id,
      childDisplayName: children.displayName,
      rewardId: rewards.id,
      rewardName: rewards.name,
      rewardCost: rewards.cost,
    })
    .from(rewardRequests)
    .innerJoin(children, eq(children.id, rewardRequests.childId))
    .innerJoin(rewards, eq(rewards.id, rewardRequests.rewardId))
    .where(eq(rewardRequests.parentUserId, auth.context.userId))
    .orderBy(desc(rewardRequests.requestedAt));

  return ok({ rewardRequests: rows });
}

export async function POST(request: Request) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const body = await request.json().catch(() => null);
  const parsed = createRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Invalid reward request payload.", parsed.error.flatten());
  }

  const child = await getDb().query.children.findFirst({
    where: and(
      eq(children.id, parsed.data.childId),
      eq(children.parentUserId, auth.context.userId)
    ),
  });

  if (!child) {
    return fail(404, "Child not found.");
  }

  const reward = await getDb().query.rewards.findFirst({
    where: and(
      eq(rewards.id, parsed.data.rewardId),
      eq(rewards.parentUserId, auth.context.userId),
      eq(rewards.isActive, true)
    ),
  });

  if (!reward) {
    return fail(404, "Reward not found or inactive.");
  }

  const [created] = await getDb()
    .insert(rewardRequests)
    .values({
      parentUserId: auth.context.userId,
      childId: child.id,
      rewardId: reward.id,
      notes: parsed.data.notes,
      status: "pending",
    })
    .returning();

  return ok({ rewardRequest: created }, { status: 201 });
}
