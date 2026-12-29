import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { requireParentContext } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import {
  assessmentAttempts,
  assessmentOptions,
  children,
  walletTransactions,
} from "@/lib/db/schema";

const answerSchema = z.object({
  questionId: z.uuid(),
  optionId: z.uuid(),
});

const payloadSchema = z.object({
  childId: z.uuid(),
  answers: z.array(answerSchema).min(1),
});

export async function POST(request: Request) {
  const auth = await requireParentContext();
  if (!auth.ok) {
    return fail(auth.status, auth.message);
  }

  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Invalid assessment submission.", parsed.error.flatten());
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

  const optionIds = parsed.data.answers.map((entry) => entry.optionId);

  const options = await getDb()
    .select({
      id: assessmentOptions.id,
      questionId: assessmentOptions.questionId,
      isCorrect: assessmentOptions.isCorrect,
    })
    .from(assessmentOptions)
    .where(inArray(assessmentOptions.id, optionIds));

  const optionsById = new Map(options.map((entry) => [entry.id, entry]));

  let score = 0;
  for (const answer of parsed.data.answers) {
    const option = optionsById.get(answer.optionId);
    if (!option) continue;
    if (option.questionId !== answer.questionId) continue;
    if (option.isCorrect) score += 1;
  }

  const pointsAwarded = score * 10;

  const [attempt] = await getDb().transaction(async (tx) => {
    const [createdAttempt] = await tx
      .insert(assessmentAttempts)
      .values({
        childId: child.id,
        score,
        totalQuestions: parsed.data.answers.length,
        pointsAwarded,
        answerMap: parsed.data.answers,
      })
      .returning();

    await tx
      .update(children)
      .set({
        kbucksBalance: child.kbucksBalance + pointsAwarded,
        updatedAt: new Date(),
      })
      .where(eq(children.id, child.id));

    if (pointsAwarded > 0) {
      await tx.insert(walletTransactions).values({
        childId: child.id,
        transactionType: "earn",
        amount: pointsAwarded,
        source: "assessment_submission",
        metadata: {
          attemptId: createdAttempt.id,
          score,
          totalQuestions: parsed.data.answers.length,
        },
      });
    }

    return [createdAttempt];
  });

  return ok({
    attempt,
    score,
    totalQuestions: parsed.data.answers.length,
    pointsAwarded,
  });
}
