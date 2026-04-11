import { z } from "zod";
import { fail, ok } from "@/lib/api/http";
import { getLessonWithQuestions } from "@/src/lib/curriculum/queries";

const paramSchema = z.object({
  lessonSlug: z.string().trim().min(1),
});

export async function GET(
  _: Request,
  { params }: { params: Promise<{ lessonSlug: string }> }
) {
  const parsed = paramSchema.safeParse(await params);
  if (!parsed.success) {
    return fail(400, "Invalid lesson slug.", parsed.error.flatten());
  }

  const lesson = await getLessonWithQuestions(parsed.data.lessonSlug);
  if (!lesson) {
    return fail(404, "Lesson not found.");
  }

  return ok({ lesson });
}
