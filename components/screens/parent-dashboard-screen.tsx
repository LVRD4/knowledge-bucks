"use client";

import { Award, CheckCircle, Coins, Gift, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/kb/button";

type Child = {
  id: string;
  displayName: string;
  learningLevel: string;
  kbucksBalance: number;
};

type Txn = {
  id: string;
  childId: string;
  transactionType: "earn" | "spend" | "adjustment";
  amount: number;
  source: string;
  createdAt: string;
};

type OverviewResponse = {
  parent: {
    fullName: string;
  };
  summary: {
    managedChildren: number;
    pendingApprovals: number;
    activeRewards: number;
    totalKbucksAcrossChildren: number;
  };
  children: Child[];
  recentTransactions: Txn[];
};

export function ParentDashboardScreen() {
  const router = useRouter();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadOverview() {
    setLoading(true);
    setError(null);

    const response = await fetch("/api/parent/overview", { method: "GET" });
    const body = await response.json();

    if (!response.ok) {
      setError(body?.error?.message ?? "Failed to load dashboard data.");
      setLoading(false);
      return;
    }

    setData(body.data as OverviewResponse);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;

    void fetch("/api/parent/overview", { method: "GET" })
      .then(async (response) => {
        const body = await response.json();

        if (cancelled) {
          return;
        }

        if (!response.ok) {
          setError(body?.error?.message ?? "Failed to load dashboard data.");
          setLoading(false);
          return;
        }

        setData(body.data as OverviewResponse);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setError("Failed to load dashboard data.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const mostRecentChild = useMemo(() => data?.children[0] ?? null, [data]);

  if (loading) {
    return (
      <div className="min-h-screen p-6 pb-24 lg:pb-6">
        <div className="mx-auto max-w-6xl">
          <p className="text-muted-foreground">Loading parent dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen p-6 pb-24 lg:pb-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <p className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-destructive">
            {error ?? "Unable to load dashboard."}
          </p>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h2 className="mb-2">Parent Dashboard</h2>
          <p className="text-muted-foreground">
            Welcome back, {data.parent.fullName}. You manage {data.summary.managedChildren} child
            {data.summary.managedChildren === 1 ? "" : "ren"}.
          </p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Award className="h-5 w-5 text-primary" />
              </div>
              <h4>Primary Child</h4>
            </div>
            <div className="mb-1 text-3xl text-foreground">
              {mostRecentChild?.displayName ?? "—"}
            </div>
            <p className="text-muted-foreground">{mostRecentChild?.learningLevel ?? "No child yet"}</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
                <Coins className="h-5 w-5 text-accent" />
              </div>
              <h4>Total K-Bucks</h4>
            </div>
            <div className="mb-1 text-3xl text-foreground">{data.summary.totalKbucksAcrossChildren}</div>
            <p className="text-muted-foreground">Across all children</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
              <h4>Pending Approvals</h4>
            </div>
            <div className="mb-1 text-3xl text-foreground">{data.summary.pendingApprovals}</div>
            <p className="text-muted-foreground">Reward requests awaiting action</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10">
                <Gift className="h-5 w-5 text-warning" />
              </div>
              <h4>Active Rewards</h4>
            </div>
            <div className="mb-1 text-3xl text-foreground">{data.summary.activeRewards}</div>
            <p className="text-muted-foreground">Rewards available to request</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3>Recent Transactions</h3>
              <Button variant="secondary" onClick={() => router.push("/parent/children")}>
                Manage Children
              </Button>
            </div>

            <div className="space-y-3">
              {data.recentTransactions.length === 0 ? (
                <div className="rounded-xl border border-border bg-card p-4 text-muted-foreground">
                  No wallet activity yet.
                </div>
              ) : (
                data.recentTransactions.map((activity) => (
                  <div key={activity.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="mb-2 flex items-start justify-between">
                      <div>
                        <h4 className="mb-1">{activity.source}</h4>
                        <p className="text-muted-foreground">{activity.transactionType}</p>
                      </div>
                      <div
                        className={`flex items-center gap-1 ${
                          activity.amount > 0 ? "text-success" : "text-foreground"
                        }`}
                      >
                        {activity.amount > 0 ? "+" : ""}
                        {activity.amount}
                        <Coins className="ml-1 h-4 w-4 text-accent" />
                      </div>
                    </div>
                    <p className="text-muted-foreground">
                      {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3>Quick Actions</h3>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => router.push("/parent/approvals")}
                className="w-full rounded-xl border border-warning/20 bg-warning/5 p-6 text-left transition-colors hover:bg-warning/10"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning/10">
                    <CheckCircle className="h-6 w-6 text-warning" />
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">Review Requests</h4>
                    <p className="text-muted-foreground">
                      {data.summary.pendingApprovals} pending approvals
                    </p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-warning text-warning-foreground">
                    {data.summary.pendingApprovals}
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push("/parent/rewards")}
                className="w-full rounded-xl border border-border bg-card p-6 text-left transition-colors hover:bg-secondary"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                    <Gift className="h-6 w-6 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">Manage Rewards</h4>
                    <p className="text-muted-foreground">Create and edit rewards</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push("/parent/insights")}
                className="w-full rounded-xl border border-border bg-card p-6 text-left transition-colors hover:bg-secondary"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">Learning Insights</h4>
                    <p className="text-muted-foreground">View detailed progress</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
