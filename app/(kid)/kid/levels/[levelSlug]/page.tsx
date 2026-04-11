import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { LessonCard } from "@/components/curriculum/LessonCard";
import { getAllCurriculumLevels } from "@/src/lib/curriculum/queries";

export const dynamic = "force-dynamic";

export default async function KidLevelPage({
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

  const normalLessons = level.lessons.filter((lesson) => lesson.type === "normal_lesson");
  const capstone = level.lessons.find((lesson) => lesson.type === "capstone_quiz") ?? null;

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/kid/roadmap"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to roadmap
        </Link>

        <header className="mb-8">
          <p className="text-sm text-primary">Level {level.levelNumber}</p>
          <h1 className="mt-2">{level.title}</h1>
          <p className="mt-2 text-muted-foreground">{level.focusSummary}</p>
        </header>

        <section className="mb-8">
          <h2 className="mb-4 text-xl">Lessons</h2>
          <div className="space-y-4">
            {normalLessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                href={`/kid/lessons/${lesson.slug}`}
              />
            ))}
          </div>
        </section>

        {capstone && (
          <section>
            <h2 className="mb-4 text-xl">Capstone Quiz</h2>
            <LessonCard lesson={capstone} href={`/kid/capstone/${level.slug}`} />
          </section>
        )}
      </div>
    </div>
  );
}
