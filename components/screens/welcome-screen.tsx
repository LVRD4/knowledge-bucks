"use client";

import { Coins, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/kb/button";

export function WelcomeScreen() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-accent/5 to-success/5 p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="mb-4 inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-primary">
          <Coins className="h-14 w-14 text-primary-foreground" />
        </div>

        <div>
          <h1 className="mb-3 text-primary">Knowledge Bucks</h1>
          <p className="text-muted-foreground">
            Learn real-world money skills and earn rewards
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => router.push("/assessment")}
          >
            Start as Student
          </Button>

          <Button
            variant="secondary"
            className="flex w-full items-center justify-center gap-2"
            onClick={() => router.push("/parent/dashboard")}
          >
            <Users className="h-5 w-5" />
            Parent Portal
          </Button>
        </div>

        <p className="pt-4 text-muted-foreground">
          New here? Start with a quick assessment to find your level
        </p>
      </div>
    </div>
  );
}
