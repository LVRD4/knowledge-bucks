import { z } from "zod";
import { fail, ok } from "@/lib/api/http";
import { getCapstoneQuizWithQuestions } from "@/src/lib/curriculum/queries";

const paramSchema = z.object({
  levelNumber: z.coerce.number().int().min(1).max(5),
});

export async function GET(
  _: Request,
  { params }: { params: Promise<{ levelNumber: string }> }
) {
  const parsed = paramSchema.safeParse(await params);
  if (!parsed.success) {
    return fail(400, "Invalid level number.", parsed.error.flatten());
  }

  const capstoneQuiz = await getCapstoneQuizWithQuestions(parsed.data.levelNumber);
  if (!capstoneQuiz) {
    return fail(404, "Capstone quiz not found for this level.");
  }

  return ok({ capstoneQuiz });
}
