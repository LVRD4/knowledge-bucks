"use client";

import { Coins, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/kb/button";

type QuizCompleteScreenProps = {
  kbucks?: number;
};

export function QuizCompleteScreen({ kbucks: inputKbucks = 30 }: QuizCompleteScreenProps) {
  const router = useRouter();
  const kbucks = Number.isFinite(inputKbucks) ? inputKbucks : 30;

  return (
    <div className="flex min-h-screen items-center justify-center p-6 pb-24 lg:pb-6">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full bg-accent/10">
          <Trophy className="h-12 w-12 text-accent" />
        </div>

        <h2 className="mb-3">Lesson Complete!</h2>
        <p className="mb-8 text-muted-foreground">
          Great work! You&apos;ve earned K-Bucks
        </p>

        <div className="mb-8 rounded-2xl border-2 border-accent bg-card p-8">
          <div className="mb-2 flex items-center justify-center gap-3">
            <Coins className="h-8 w-8 text-accent" />
            <div className="text-5xl text-accent">+{kbucks}</div>
          </div>
          <p className="text-muted-foreground">K-Bucks Earned</p>
        </div>

        <div className="space-y-3">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => router.push("/roadmap")}
          >
            Continue Learning
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => router.push("/wallet")}
          >
            View Wallet
          </Button>
        </div>
      </div>
    </div>
  );
}
