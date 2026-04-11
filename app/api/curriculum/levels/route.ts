import { ok } from "@/lib/api/http";
import { getAllCurriculumLevels } from "@/src/lib/curriculum/queries";

export async function GET() {
  const levels = await getAllCurriculumLevels();
  return ok({ levels });
}
