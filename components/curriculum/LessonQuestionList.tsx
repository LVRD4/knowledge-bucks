"use client";

import { useEffect, useMemo, useState } from "react";
import { Coins } from "lucide-react";
import { ProgressBar } from "@/components/kb/progress-bar";
import { QuestionRenderer } from "@/components/curriculum/QuestionRenderer";
import {
  calculateLessonReward,
  KID_PROGRESS_STORAGE_KEY,
  type KidProgressStore,
} from "@/src/lib/curriculum/progress";
import type { CurriculumLessonSeed } from "@/src/types/curriculum";

interface LessonQuestionListProps {
  lesson: CurriculumLessonSeed;
}

export function LessonQuestionList({ lesson }: LessonQuestionListProps) {
  const [results, setResults] = useState<Record<string, boolean>>({});

  const totalQuestions = lesson.questions.length;
  const answeredQuestions = Object.keys(results).length;
  const correctAnswers = Object.values(results).filter(Boolean).length;

  const rewardLabel = useMemo(() => {
    if (lesson.type === "capstone_quiz") {
      return `${lesson.rewardKbucksBase ?? 0} base K-Bucks`;
    }

    return `${lesson.rewardKbucks ?? 0} K-Bucks`;
  }, [lesson.rewardKbucks, lesson.rewardKbucksBase, lesson.type]);

  useEffect(() => {
    if (answeredQuestions !== totalQuestions || totalQuestions === 0) {
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    const rewardEarned = calculateLessonReward(lesson, correctAnswers, totalQuestions);

    let progress: KidProgressStore = { lessons: {} };
    const existingRaw = window.localStorage.getItem(KID_PROGRESS_STORAGE_KEY);
    if (existingRaw) {
      try {
        progress = JSON.parse(existingRaw) as KidProgressStore;
      } catch {
        progress = { lessons: {} };
      }
    }

    progress.lessons[lesson.slug] = {
      lessonId: lesson.id,
      lessonSlug: lesson.slug,
      lessonType: lesson.type,
      levelNumber: lesson.levelNumber,
      correctAnswers,
      totalQuestions,
      rewardEarned,
      completedAtIso: new Date().toISOString(),
    };

    window.localStorage.setItem(KID_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(new Event("kb-progress-updated"));
  }, [
    answeredQuestions,
    correctAnswers,
    lesson,
    totalQuestions,
  ]);

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">
              Progress: {answeredQuestions}/{totalQuestions} answered
            </p>
            <p className="text-sm text-muted-foreground">Current score: {correctAnswers}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/20 px-3 py-1 text-sm text-accent-foreground">
            <Coins className="h-4 w-4 text-accent" />
            {rewardLabel}
          </div>
        </div>
        <ProgressBar current={answeredQuestions} total={totalQuestions} />
      </div>

      {lesson.questions.map((question, questionIndex) => (
        <QuestionRenderer
          key={question.id}
          question={question}
          index={questionIndex + 1}
          onSubmitted={({ questionId, isCorrect }) =>
            setResults((prev) => ({ ...prev, [questionId]: isCorrect }))
          }
        />
      ))}

      {answeredQuestions === totalQuestions && (
        <div className="rounded-2xl border border-success/30 bg-success/10 p-4">
          <p className="font-medium text-success">
            Completed: {correctAnswers}/{totalQuestions} correct
          </p>
          <p className="mt-1 text-sm text-foreground">
            Great work. You reviewed every question and explanation.
          </p>
        </div>
      )}
    </section>
  );
}
