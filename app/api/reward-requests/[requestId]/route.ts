import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { rewardRequests } from "@/lib/db/schema";

const paramSchema = z.object({
  requestId: z.uuid(),
});

const patchSchema = z.object({
  status: z.enum(["approved", "denied"]),
  notes: z.string().trim().max(300).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const parsedParams = paramSchema.safeParse(await params);
  if (!parsedParams.success) {
    return fail(400, "Invalid request ID.");
  }

  const body = await request.json().catch(() => null);
  const parsedBody = patchSchema.safeParse(body);
  if (!parsedBody.success) {
    return fail(400, "Invalid update payload.", parsedBody.error.flatten());
  }

  const [updated] = await getDb()
    .update(rewardRequests)
    .set({
      status: parsedBody.data.status,
      notes: parsedBody.data.notes,
      respondedAt: new Date(),
    })
    .where(
      and(
        eq(rewardRequests.id, parsedParams.data.requestId),
        eq(rewardRequests.parentUserId, auth.context.userId)
      )
    )
    .returning();

  if (!updated) {
    return fail(404, "Reward request not found.");
  }

  return ok({ rewardRequest: updated });
}
