import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { ok, fail } from "@/lib/api/http";
import { getDb } from "@/lib/db";
import { assessmentOptions, assessmentQuestions } from "@/lib/db/schema";

const querySchema = z.object({
  topicKey: z.string().trim().min(1).optional(),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    topicKey: url.searchParams.get("topicKey") ?? undefined,
  });

  if (!parsed.success) {
    return fail(400, "Invalid query parameters.", parsed.error.flatten());
  }

  const condition = parsed.data.topicKey
    ? and(
        eq(assessmentQuestions.isActive, true),
        eq(assessmentQuestions.topicKey, parsed.data.topicKey)
      )
    : eq(assessmentQuestions.isActive, true);

  const rows = await getDb()
    .select({
      questionId: assessmentQuestions.id,
      topicKey: assessmentQuestions.topicKey,
      prompt: assessmentQuestions.prompt,
      difficulty: assessmentQuestions.difficulty,
      questionSortOrder: assessmentQuestions.sortOrder,
      optionId: assessmentOptions.id,
      optionText: assessmentOptions.optionText,
      optionSortOrder: assessmentOptions.sortOrder,
    })
    .from(assessmentQuestions)
    .leftJoin(
      assessmentOptions,
      eq(assessmentOptions.questionId, assessmentQuestions.id)
    )
    .where(condition)
    .orderBy(asc(assessmentQuestions.sortOrder), asc(assessmentOptions.sortOrder));

  const grouped = new Map<
    string,
    {
      id: string;
      topicKey: string;
      prompt: string;
      difficulty: string;
      sortOrder: number;
      options: Array<{ id: string; text: string; sortOrder: number }>;
    }
  >();

  for (const row of rows) {
    const existing = grouped.get(row.questionId);

    if (!existing) {
      grouped.set(row.questionId, {
        id: row.questionId,
        topicKey: row.topicKey,
        prompt: row.prompt,
        difficulty: row.difficulty,
        sortOrder: row.questionSortOrder,
        options:
          row.optionId && row.optionText
            ? [
                {
                  id: row.optionId,
                  text: row.optionText,
                  sortOrder: row.optionSortOrder ?? 0,
                },
              ]
            : [],
      });
      continue;
    }

    if (row.optionId && row.optionText) {
      existing.options.push({
        id: row.optionId,
        text: row.optionText,
        sortOrder: row.optionSortOrder ?? 0,
      });
    }
  }

  return ok({ questions: Array.from(grouped.values()) });
}
