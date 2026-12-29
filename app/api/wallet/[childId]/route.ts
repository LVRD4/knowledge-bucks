import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { children, walletTransactions } from "@/lib/db/schema";

const paramSchema = z.object({
  childId: z.uuid(),
});

export async function GET(
  _: Request,
  { params }: { params: Promise<{ childId: string }> }
) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const parsedParams = paramSchema.safeParse(await params);
  if (!parsedParams.success) {
    return fail(400, "Invalid child ID.");
  }

  const child = await getDb().query.children.findFirst({
    where: and(
      eq(children.id, parsedParams.data.childId),
      eq(children.parentUserId, auth.context.userId)
    ),
  });

  if (!child) {
    return fail(404, "Child not found.");
  }

  const transactions = await getDb().query.walletTransactions.findMany({
    where: eq(walletTransactions.childId, child.id),
    orderBy: [desc(walletTransactions.createdAt)],
    limit: 50,
  });

  const calculatedBalance = transactions.reduce(
    (total, entry) => total + entry.amount,
    0
  );

  return ok({
    child: {
      id: child.id,
      displayName: child.displayName,
      learningLevel: child.learningLevel,
      storedBalance: child.kbucksBalance,
      calculatedBalance,
    },
    transactions,
  });
}
