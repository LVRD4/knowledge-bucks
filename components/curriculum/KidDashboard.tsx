"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpenCheck, Coins, Target, Wallet } from "lucide-react";
import {
  KID_PROGRESS_STORAGE_KEY,
  type KidProgressStore,
} from "@/src/lib/curriculum/progress";
import type { CurriculumLevelSeed } from "@/src/types/curriculum";

interface KidDashboardProps {
  levels: CurriculumLevelSeed[];
}

function emptyProgress(): KidProgressStore {
  return { lessons: {} };
}

export function KidDashboard({ levels }: KidDashboardProps) {
  const [progress, setProgress] = useState<KidProgressStore>(emptyProgress);

  useEffect(() => {
    function readProgress() {
      const raw = window.localStorage.getItem(KID_PROGRESS_STORAGE_KEY);
      if (!raw) {
        setProgress(emptyProgress());
        return;
      }

      try {
        const parsed = JSON.parse(raw) as KidProgressStore;
        if (!parsed.lessons || typeof parsed.lessons !== "object") {
          setProgress(emptyProgress());
          return;
        }
        setProgress(parsed);
      } catch {
        setProgress(emptyProgress());
      }
    }

    readProgress();
    window.addEventListener("storage", readProgress);
    window.addEventListener("kb-progress-updated", readProgress);
    return () => {
      window.removeEventListener("storage", readProgress);
      window.removeEventListener("kb-progress-updated", readProgress);
    };
  }, []);

  const summary = useMemo(() => {
    const orderedLessonItems = levels.flatMap((level) =>
      [...level.lessons]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((lesson) => ({ lesson, levelSlug: level.slug }))
    );

    const totalLessons = orderedLessonItems.length;
    const completedEntries = Object.values(progress.lessons);
    const completedCount = completedEntries.length;
    const completionPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    const totalCorrect = completedEntries.reduce(
      (sum, entry) => sum + entry.correctAnswers,
      0
    );
    const totalAnswered = completedEntries.reduce(
      (sum, entry) => sum + entry.totalQuestions,
      0
    );
    const accuracyPercent =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    const totalKbucksEarned = completedEntries.reduce(
      (sum, entry) => sum + entry.rewardEarned,
      0
    );

    const nextLessonItem =
      orderedLessonItems.find(({ lesson }) => !progress.lessons[lesson.slug]) ?? null;

    const nextHref = nextLessonItem
      ? nextLessonItem.lesson.type === "capstone_quiz"
        ? `/kid/capstone/${nextLessonItem.levelSlug}`
        : `/kid/lessons/${nextLessonItem.lesson.slug}`
      : "/kid/roadmap";

    const nextLabel = nextLessonItem
      ? `Continue: ${nextLessonItem.lesson.title}`
      : "Review roadmap";

    return {
      totalLessons,
      completedCount,
      completionPercent,
      accuracyPercent,
      totalKbucksEarned,
      nextHref,
      nextLabel,
    };
  }, [levels, progress.lessons]);

  return (
    <div className="space-y-5">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Completed</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {summary.completedCount}/{summary.totalLessons}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{summary.completionPercent}% roadmap</p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Accuracy</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{summary.accuracyPercent}%</p>
          <p className="mt-1 text-sm text-muted-foreground">Across completed lessons</p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">K-Bucks Earned</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{summary.totalKbucksEarned}</p>
          <p className="mt-1 text-sm text-muted-foreground">From finished lessons</p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Levels</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{levels.length}</p>
          <p className="mt-1 text-sm text-muted-foreground">Available to complete</p>
        </article>
      </section>

      <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
        <p className="text-sm text-primary">Next up</p>
        <h2 className="mt-1 text-lg">{summary.nextLabel}</h2>
        <Link
          href={summary.nextHref}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground transition hover:opacity-90"
        >
          Continue learning
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link
          href="/kid/roadmap"
          className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40"
        >
          <BookOpenCheck className="h-5 w-5 text-primary" />
          <h3 className="mt-3 text-base">Go to Learn</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Open all levels, lessons, and capstones.
          </p>
        </Link>
        <Link
          href="/wallet"
          className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40"
        >
          <Wallet className="h-5 w-5 text-primary" />
          <h3 className="mt-3 text-base">Check Wallet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            See your K-Bucks balance and spending.
          </p>
        </Link>
        <Link
          href={summary.nextHref}
          className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40"
        >
          <Target className="h-5 w-5 text-primary" />
          <h3 className="mt-3 text-base">Current Goal</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Jump back to your next learning activity.
          </p>
        </Link>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4">
        <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Coins className="h-4 w-4 text-accent" />
          Tip: finish capstones with 80%+ for bonus K-Bucks.
        </p>
      </section>
    </div>
  );
}

