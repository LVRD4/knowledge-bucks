import { and, count, desc, eq, inArray } from "drizzle-orm";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import {
  children,
  rewardRequests,
  rewards,
  walletTransactions,
} from "@/lib/db/schema";

export async function GET() {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const managedChildren = await getDb().query.children.findMany({
    where: eq(children.parentUserId, auth.context.userId),
    orderBy: [desc(children.createdAt)],
  });

  const [pendingApprovals] = await getDb()
    .select({ total: count() })
    .from(rewardRequests)
    .where(
      and(
        eq(rewardRequests.parentUserId, auth.context.userId),
        eq(rewardRequests.status, "pending")
      )
    );

  const [activeRewards] = await getDb()
    .select({ total: count() })
    .from(rewards)
    .where(
      and(eq(rewards.parentUserId, auth.context.userId), eq(rewards.isActive, true))
    );

  const childIds = managedChildren.map((child) => child.id);
  const recentTransactions =
    childIds.length === 0
      ? []
      : await getDb().query.walletTransactions.findMany({
          where: inArray(walletTransactions.childId, childIds),
          orderBy: [desc(walletTransactions.createdAt)],
          limit: 20,
        });

  return ok({
    parent: {
      userId: auth.context.userId,
      fullName: auth.context.fullName,
      email: auth.context.email,
    },
    summary: {
      managedChildren: managedChildren.length,
      pendingApprovals: pendingApprovals?.total ?? 0,
      activeRewards: activeRewards?.total ?? 0,
      totalKbucksAcrossChildren: managedChildren.reduce(
        (sum, child) => sum + child.kbucksBalance,
        0
      ),
    },
    children: managedChildren,
    recentTransactions,
  });
}
