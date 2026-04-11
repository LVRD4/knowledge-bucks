"use client";

import { CheckCircle, Target, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/kb/button";

type AssessmentResultsScreenProps = {
  score?: number;
  total?: number;
};

export function AssessmentResultsScreen({ score: inputScore = 0, total: inputTotal = 5 }: AssessmentResultsScreenProps) {
  const router = useRouter();
  const total = Number.isFinite(inputTotal) && inputTotal > 0 ? inputTotal : 5;
  const rawScore = Number.isFinite(inputScore) ? inputScore : 0;
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(rawScore, total)) : 0;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  const level =
    percentage >= 80
      ? { name: "Advanced", color: "text-success" }
      : percentage >= 60
      ? { name: "Intermediate", color: "text-primary" }
      : { name: "Beginner", color: "text-warning" };

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
            <CheckCircle className="h-10 w-10 text-success" />
          </div>
          <h2 className="mb-2">Assessment Complete!</h2>
          <p className="text-muted-foreground">Here&apos;s how you did</p>
        </div>

        <div className="mb-6 rounded-2xl border border-border bg-card p-8 text-center">
          <div className="mb-6">
            <div className={`mb-2 text-6xl ${level.color}`}>{percentage}%</div>
            <div className="text-muted-foreground">
              {score} out of {total} correct
            </div>
          </div>

          <div className={`inline-block rounded-xl bg-current/10 px-6 py-3 ${level.color}`}>
            <div style={{ color: "inherit" }}>Your Level: {level.name}</div>
          </div>
        </div>

        <div className="mb-8 space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-success/10">
              <Target className="h-5 w-5 text-success" />
            </div>
            <div>
              <h4 className="mb-1">Strengths</h4>
              <p className="text-muted-foreground">
                Basic money concepts, identifying needs vs wants
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="mb-1">Room to Grow</h4>
              <p className="text-muted-foreground">
                Budgeting strategies, saving techniques
              </p>
            </div>
          </div>
        </div>

        <Button
          variant="primary"
          className="w-full"
          onClick={() => router.push("/roadmap")}
        >
          Start Learning
        </Button>
      </div>
    </div>
  );
}
