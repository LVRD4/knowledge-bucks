"use client";

import { Coins, Gift, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/kb/button";

const rewards = [
  { id: "1", name: "Extra Screen Time", cost: 50 },
  { id: "2", name: "Choose Dinner", cost: 75 },
  { id: "3", name: "Ice Cream Trip", cost: 100 },
  { id: "4", name: "New Book", cost: 150 },
  { id: "5", name: "Movie Night", cost: 200 },
];

export function WalletScreen() {
  const router = useRouter();
  const balance = 120;

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-8">Your Wallet</h2>

        <div className="mb-8 rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
          <div className="mb-4 flex items-center gap-3">
            <Coins className="h-8 w-8" />
            <h3 className="text-primary-foreground">K-Bucks Balance</h3>
          </div>
          <div className="mb-4 text-6xl">{balance}</div>
          <div className="flex items-center gap-2 text-primary-foreground/80">
            <TrendingUp className="h-4 w-4" />
            <span>+30 this week</span>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="mb-1">Available Rewards</h3>
          <p className="text-muted-foreground">Request rewards set by your parents</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {rewards.map((reward) => {
            const canAfford = balance >= reward.cost;

            return (
              <div
                key={reward.id}
                className={`rounded-2xl border bg-card p-6 ${
                  canAfford ? "border-border" : "border-border opacity-60"
                }`}
              >
                <div className="mb-4 flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      canAfford ? "bg-accent/10" : "bg-muted"
                    }`}
                  >
                    <Gift
                      className={`h-6 w-6 ${
                        canAfford ? "text-accent" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">{reward.name}</h4>
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-accent" />
                      <span className="text-muted-foreground">{reward.cost}</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant={canAfford ? "primary" : "secondary"}
                  className="w-full"
                  disabled={!canAfford}
                  onClick={() => router.push(`/reward-request/${reward.id}`)}
                >
                  {canAfford ? "Request" : `Need ${reward.cost - balance} more`}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
