"use client";

import { Check, Coins, Gift, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/kb/button";
import { StatusBadge } from "@/components/kb/status-badge";

type RewardRequest = {
  id: string;
  status: "pending" | "approved" | "denied";
  notes: string | null;
  requestedAt: string;
  respondedAt: string | null;
  childId: string;
  childDisplayName: string;
  rewardId: string;
  rewardName: string;
  rewardCost: number;
};

export function ApprovalScreen() {
  const [requests, setRequests] = useState<RewardRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void fetch("/api/reward-requests", { method: "GET" })
      .then(async (response) => {
        const body = await response.json();

        if (cancelled) {
          return;
        }

        if (!response.ok) {
          setError(body?.error?.message ?? "Failed to load reward requests.");
          setLoading(false);
          return;
        }

        setRequests(body.data.rewardRequests ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setError("Failed to load reward requests.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function updateRequest(id: string, status: "approved" | "denied") {
    const response = await fetch(`/api/reward-requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    const body = await response.json();

    if (!response.ok) {
      setError(body?.error?.message ?? "Failed to update reward request.");
      return;
    }

    const updated = body.data.rewardRequest as RewardRequest;
    setRequests((prev) => prev.map((entry) => (entry.id === id ? { ...entry, ...updated } : entry)));
  }

  const pendingRequests = requests.filter((entry) => entry.status === "pending");
  const resolvedRequests = requests.filter((entry) => entry.status !== "pending");

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h2 className="mb-2">Reward Approvals</h2>
          <p className="text-muted-foreground">Review and approve reward requests</p>
        </div>

        {error && (
          <p className="mb-4 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-muted-foreground">Loading reward requests...</p>
        ) : (
          <>
            {pendingRequests.length > 0 && (
              <div className="mb-8">
                <h3 className="mb-4">Pending Requests</h3>
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <div
                      key={request.id}
                      className="rounded-2xl border-2 border-warning/30 bg-card p-6"
                    >
                      <div className="mb-4 flex items-start gap-4">
                        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10">
                          <Gift className="h-7 w-7 text-accent" />
                        </div>
                        <div className="flex-1">
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <div>
                              <h4 className="mb-1">{request.rewardName}</h4>
                              <p className="text-muted-foreground">
                                Requested by {request.childDisplayName}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 text-foreground">
                              <Coins className="h-5 w-5 text-accent" />
                              <span>{request.rewardCost}</span>
                            </div>
                          </div>
                          <p className="text-muted-foreground">
                            {new Date(request.requestedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button
                          variant="success"
                          onClick={() => void updateRequest(request.id, "approved")}
                          className="flex flex-1 items-center justify-center gap-2"
                        >
                          <Check className="h-5 w-5" />
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => void updateRequest(request.id, "denied")}
                          className="flex flex-1 items-center justify-center gap-2"
                        >
                          <X className="h-5 w-5" />
                          Deny
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {pendingRequests.length === 0 && (
              <div className="mb-8 rounded-2xl border border-border bg-card p-12 text-center">
                <Gift className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                <h3 className="mb-2">No pending requests</h3>
                <p className="text-muted-foreground">You&apos;ll see new reward requests here</p>
              </div>
            )}

            {resolvedRequests.length > 0 && (
              <div>
                <h3 className="mb-4">Request History</h3>
                <div className="space-y-3">
                  {resolvedRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Gift className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">{request.rewardName}</h4>
                        <p className="text-muted-foreground">
                          {new Date(request.requestedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Coins className="h-4 w-4 text-accent" />
                          {request.rewardCost}
                        </div>
                        <StatusBadge status={request.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
