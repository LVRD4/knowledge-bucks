import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock3, Coins } from "lucide-react";
import { LessonQuestionList } from "@/components/curriculum/LessonQuestionList";
import {
  getAllCurriculumLevels,
  getLessonWithAnswerKey,
} from "@/src/lib/curriculum/queries";

export const dynamic = "force-dynamic";

export default async function KidLessonPage({
  params,
}: {
  params: Promise<{ lessonSlug: string }>;
}) {
  const { lessonSlug } = await params;

  const [lesson, levels] = await Promise.all([
    getLessonWithAnswerKey(lessonSlug),
    getAllCurriculumLevels(),
  ]);

  if (!lesson) {
    notFound();
  }

  const level = levels.find((item) => item.levelNumber === lesson.levelNumber);
  const backHref = level ? `/kid/levels/${level.slug}` : "/kid/roadmap";

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to level
        </Link>

        <header className="mb-5 rounded-2xl border border-border bg-card p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
              Level {lesson.levelNumber}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs ${
                lesson.type === "capstone_quiz"
                  ? "bg-primary/15 text-primary"
                  : "bg-success/15 text-success"
              }`}
            >
              {lesson.type === "capstone_quiz" ? "Capstone Quiz" : "Lesson"}
            </span>
          </div>
          <h1>{lesson.title}</h1>
          <p className="mt-2 text-muted-foreground">{lesson.shortDescription}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-4 w-4 text-primary" />
              {lesson.estimatedMinutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <Coins className="h-4 w-4 text-accent" />
              {lesson.type === "capstone_quiz" ? lesson.rewardKbucksBase : lesson.rewardKbucks}{" "}
              K-Bucks
            </span>
          </div>
        </header>

        {lesson.scenarioIntro && (
          <section className="mb-5 rounded-2xl border border-primary/20 bg-primary/5 p-5">
            <h2 className="mb-2 text-base">Scenario</h2>
            <p className="text-foreground">{lesson.scenarioIntro}</p>
          </section>
        )}

        <LessonQuestionList lesson={lesson} />
      </div>
    </div>
  );
}
