"use client";

import { Clock, Coins, Gift } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/kb/button";
import { StatusBadge } from "@/components/kb/status-badge";

const rewardData: Record<string, { name: string; cost: number; description: string }> = {
  "1": {
    name: "Extra Screen Time",
    cost: 50,
    description: "30 extra minutes of screen time",
  },
  "2": {
    name: "Choose Dinner",
    cost: 75,
    description: "Pick what we have for dinner tonight",
  },
  "3": {
    name: "Ice Cream Trip",
    cost: 100,
    description: "Trip to the ice cream shop",
  },
  "4": {
    name: "New Book",
    cost: 150,
    description: "Choose a new book from the store",
  },
  "5": {
    name: "Movie Night",
    cost: 200,
    description: "Family movie night with snacks",
  },
};

interface RewardRequestScreenProps {
  rewardId: string;
}

export function RewardRequestScreen({ rewardId }: RewardRequestScreenProps) {
  const router = useRouter();
  const [requested, setRequested] = useState(false);

  const reward = useMemo(
    () => rewardData[rewardId] ?? rewardData["1"],
    [rewardId]
  );

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <Button
            variant="secondary"
            onClick={() => router.push("/wallet")}
            className="mb-4"
          >
            ← Back to Wallet
          </Button>
          <h2>Request Reward</h2>
        </div>

        <div className="mb-6 rounded-2xl border border-border bg-card p-8">
          <div className="mb-6 flex items-start gap-6">
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-accent/10">
              <Gift className="h-10 w-10 text-accent" />
            </div>
            <div className="flex-1">
              <h3 className="mb-2">{reward.name}</h3>
              <p className="mb-4 text-muted-foreground">{reward.description}</p>
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-accent" />
                <span className="text-foreground">{reward.cost} K-Bucks</span>
              </div>
            </div>
          </div>

          {requested && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/5 p-4">
              <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning" />
              <div>
                <h4 className="mb-1">Request Sent!</h4>
                <p className="text-muted-foreground">
                  Your parent will review your request soon
                </p>
              </div>
            </div>
          )}

          {!requested ? (
            <Button variant="primary" className="w-full" onClick={() => setRequested(true)}>
              Send Request to Parent
            </Button>
          ) : (
            <div className="flex items-center justify-center gap-3">
              <StatusBadge status="pending" />
              <span className="text-muted-foreground">Waiting for approval</span>
            </div>
          )}
        </div>

        {requested && (
          <div className="rounded-xl bg-muted p-4 text-center">
            <p className="text-muted-foreground">
              You&apos;ll get a notification when your parent responds
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
