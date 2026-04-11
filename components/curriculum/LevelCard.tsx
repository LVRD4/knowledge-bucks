import Link from "next/link";
import { ArrowRight, Clock3, Coins, Layers } from "lucide-react";
import type { CurriculumLevelSeed } from "@/src/types/curriculum";

interface LevelCardProps {
  level: CurriculumLevelSeed;
  href: string;
  unlocked?: boolean;
}

export function LevelCard({ level, href, unlocked = true }: LevelCardProps) {
  return (
    <article
      className={`rounded-2xl border bg-card p-5 shadow-sm transition ${
        unlocked ? "border-border hover:border-primary/40" : "border-border/70 opacity-70"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Level {level.levelNumber}</p>
          <h3 className="mt-1 text-lg">{level.title}</h3>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
          {level.progressionMetadata.roadmapLabel}
        </span>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">{level.shortDescription}</p>

      <div className="mb-5 grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          {level.totalLessons} lessons
        </div>
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-primary" />
          {level.estimatedTotalMinutes} min
        </div>
        <div className="flex items-center gap-2">
          <Coins className="h-4 w-4 text-accent" />
          {level.progressionMetadata.milestoneRewardKbucks} K-Bucks
        </div>
      </div>

      {unlocked ? (
        <Link
          href={href}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground transition hover:opacity-90"
        >
          Open level
          <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="inline-flex rounded-xl bg-muted px-4 py-2 text-sm text-muted-foreground">
          Locked
        </span>
      )}
    </article>
  );
}
