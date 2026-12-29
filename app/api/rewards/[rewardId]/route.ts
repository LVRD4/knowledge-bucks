import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { rewards } from "@/lib/db/schema";

const paramSchema = z.object({
  rewardId: z.uuid(),
});

const patchSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(2).max(255).optional(),
  cost: z.number().int().positive().max(100000).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ rewardId: string }> }
) {
  const auth = await requireParentContext();
  if (!auth.ok) return fail(auth.status, auth.message);

  const parsedParams = paramSchema.safeParse(await params);
  if (!parsedParams.success) return fail(400, "Invalid reward ID.");

  const body = await request.json().catch(() => null);
  const parsedBody = patchSchema.safeParse(body);
  if (!parsedBody.success) {
    return fail(400, "Invalid reward update payload.", parsedBody.error.flatten());
  }

  const [reward] = await getDb()
    .update(rewards)
    .set({
      ...parsedBody.data,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(rewards.id, parsedParams.data.rewardId),
        eq(rewards.parentUserId, auth.context.userId)
      )
    )
    .returning();

  if (!reward) return fail(404, "Reward not found.");
  return ok({ reward });
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ rewardId: string }> }
) {
  const auth = await requireParentContext();
  if (!auth.ok) return fail(auth.status, auth.message);

  const parsedParams = paramSchema.safeParse(await params);
  if (!parsedParams.success) return fail(400, "Invalid reward ID.");

  const [reward] = await getDb()
    .update(rewards)
    .set({
      isActive: false,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(rewards.id, parsedParams.data.rewardId),
        eq(rewards.parentUserId, auth.context.userId)
      )
    )
    .returning();

  if (!reward) return fail(404, "Reward not found.");
  return ok({ reward });
}
