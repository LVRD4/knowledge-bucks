import Link from "next/link";
import { BookOpen, Clock3, Coins, Sparkles } from "lucide-react";
import type { CurriculumLessonSeed } from "@/src/types/curriculum";

type LessonSummary = Omit<CurriculumLessonSeed, "questions">;

interface LessonCardProps {
  lesson: LessonSummary;
  href: string;
}

export function LessonCard({ lesson, href }: LessonCardProps) {
  const isCapstone = lesson.type === "capstone_quiz";
  const questionCount = isCapstone ? 8 : 5;

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {isCapstone
              ? "Capstone Quiz"
              : `Lesson ${lesson.lessonNumber ?? lesson.sortOrder}`}
          </p>
          <h3 className="mt-1 text-lg">{lesson.title}</h3>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs ${
            lesson.difficulty === "medium"
              ? "bg-warning/15 text-warning"
              : "bg-success/15 text-success"
          }`}
        >
          {lesson.difficulty}
        </span>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">{lesson.shortDescription}</p>

      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <BookOpen className="h-4 w-4 text-primary" />
          {questionCount} questions
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-4 w-4 text-primary" />
          {lesson.estimatedMinutes} min
        </span>
        <span className="inline-flex items-center gap-1">
          <Coins className="h-4 w-4 text-accent" />
          {isCapstone ? lesson.rewardKbucksBase : lesson.rewardKbucks} K-Bucks
        </span>
      </div>

      {isCapstone && lesson.rewardKbucksBonusRules.length > 0 && (
        <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">
          <p className="mb-2 font-medium text-foreground">Bonus rewards</p>
          <ul className="space-y-1 text-muted-foreground">
            {lesson.rewardKbucksBonusRules.map((rule) => (
              <li key={`${lesson.id}-${rule.minScorePercent}`} className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {rule.label}: +{rule.bonusKbucks} K-Bucks
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link
        href={href}
        className="inline-flex rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground transition hover:opacity-90"
      >
        Start {isCapstone ? "quiz" : "lesson"}
      </Link>
    </article>
  );
}
