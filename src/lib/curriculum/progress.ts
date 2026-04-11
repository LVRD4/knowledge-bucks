import type { CurriculumBonusRule, CurriculumLessonSeed } from "@/src/types/curriculum";

export const KID_PROGRESS_STORAGE_KEY = "kb:kidProgress:v1";

export type StoredLessonProgress = {
  lessonId: string;
  lessonSlug: string;
  lessonType: CurriculumLessonSeed["type"];
  levelNumber: number;
  correctAnswers: number;
  totalQuestions: number;
  rewardEarned: number;
  completedAtIso: string;
};

export type KidProgressStore = {
  lessons: Record<string, StoredLessonProgress>;
};

function getBonusFromRules(scorePercent: number, rules: CurriculumBonusRule[]): number {
  let bestBonus = 0;
  for (const rule of rules) {
    if (scorePercent >= rule.minScorePercent && rule.bonusKbucks > bestBonus) {
      bestBonus = rule.bonusKbucks;
    }
  }
  return bestBonus;
}

export function calculateLessonReward(
  lesson: Pick<
    CurriculumLessonSeed,
    "type" | "rewardKbucks" | "rewardKbucksBase" | "rewardKbucksBonusRules"
  >,
  correctAnswers: number,
  totalQuestions: number
) {
  if (lesson.type === "normal_lesson") {
    return lesson.rewardKbucks ?? 0;
  }

  const base = lesson.rewardKbucksBase ?? 0;
  const scorePercent = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
  const bonus = getBonusFromRules(scorePercent, lesson.rewardKbucksBonusRules);
  return base + bonus;
}

