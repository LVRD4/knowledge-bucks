import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock3, Coins } from "lucide-react";
import { LessonQuestionList } from "@/components/curriculum/LessonQuestionList";
import {
  getAllCurriculumLevels,
  getCapstoneQuizWithAnswerKey,
} from "@/src/lib/curriculum/queries";

export const dynamic = "force-dynamic";

export default async function KidCapstonePage({
  params,
}: {
  params: Promise<{ levelSlug: string }>;
}) {
  const { levelSlug } = await params;
  const levels = await getAllCurriculumLevels();
  const level = levels.find((item) => item.slug === levelSlug);

  if (!level) {
    notFound();
  }

  const capstone = await getCapstoneQuizWithAnswerKey(level.levelNumber);
  if (!capstone) {
    notFound();
  }

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/kid/levels/${level.slug}`}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to level
        </Link>

        <header className="mb-5 rounded-2xl border border-border bg-card p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
              Level {capstone.levelNumber}
            </span>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs text-primary">
              Capstone Quiz
            </span>
          </div>
          <h1>{capstone.title}</h1>
          <p className="mt-2 text-muted-foreground">{capstone.shortDescription}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-4 w-4 text-primary" />
              {capstone.estimatedMinutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <Coins className="h-4 w-4 text-accent" />
              {capstone.rewardKbucksBase} base K-Bucks
            </span>
          </div>
        </header>

        <LessonQuestionList lesson={capstone} />
      </div>
    </div>
  );
}
