"use client";

import { Coins, Edit2, Gift, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/kb/button";

type Reward = {
  id: string;
  name: string;
  cost: number;
  description: string;
  isActive: boolean;
};

export function RewardsManagementScreen() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", cost: "", description: "" });

  useEffect(() => {
    let cancelled = false;

    void fetch("/api/rewards?active=true", { method: "GET" })
      .then(async (response) => {
        const body = await response.json();

        if (cancelled) {
          return;
        }

        if (!response.ok) {
          setError(body?.error?.message ?? "Failed to load rewards.");
          setLoading(false);
          return;
        }

        setRewards(body.data.rewards ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setError("Failed to load rewards.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAddReward() {
    if (!formData.name || !formData.cost || !formData.description) {
      setError("Name, cost, and description are required.");
      return;
    }

    const response = await fetch("/api/rewards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name,
        description: formData.description,
        cost: Number(formData.cost),
      }),
    });

    const body = await response.json();

    if (!response.ok) {
      setError(body?.error?.message ?? "Failed to create reward.");
      return;
    }

    setRewards((prev) => [body.data.reward as Reward, ...prev]);
    setFormData({ name: "", cost: "", description: "" });
    setShowForm(false);
  }

  async function handleDeleteReward(id: string) {
    const response = await fetch(`/api/rewards/${id}`, { method: "DELETE" });
    const body = await response.json();

    if (!response.ok) {
      setError(body?.error?.message ?? "Failed to remove reward.");
      return;
    }

    setRewards((prev) => prev.filter((entry) => entry.id !== id));
  }

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h2 className="mb-2">Manage Rewards</h2>
            <p className="text-muted-foreground">Create rewards your child can earn</p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowForm((prev) => !prev)}
            className="flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Add Reward
          </Button>
        </div>

        {showForm && (
          <div className="mb-6 rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-4">Create New Reward</h3>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block">Reward Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="e.g., Movie Night"
                  className="w-full rounded-xl border border-border bg-input-background px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block">K-Bucks Cost</label>
                <input
                  type="number"
                  value={formData.cost}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, cost: event.target.value }))
                  }
                  placeholder="e.g., 100"
                  className="w-full rounded-xl border border-border bg-input-background px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, description: event.target.value }))
                  }
                  placeholder="Brief description"
                  className="w-full rounded-xl border border-border bg-input-background px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex gap-3">
                <Button variant="primary" onClick={handleAddReward} className="flex-1">
                  Create Reward
                </Button>
                <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="mb-4 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-muted-foreground">Loading rewards...</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {rewards.map((reward) => (
              <div key={reward.id} className="rounded-2xl border border-border bg-card p-6">
                <div className="mb-4 flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10">
                    <Gift className="h-6 w-6 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">{reward.name}</h4>
                    <p className="mb-2 text-muted-foreground">{reward.description}</p>
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-accent" />
                      <span className="text-foreground">{reward.cost} K-Bucks</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    disabled
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-2 text-muted-foreground"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit (next)
                  </button>
                  <button
                    onClick={() => void handleDeleteReward(reward.id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-destructive/10 px-4 py-2 text-destructive transition-colors hover:bg-destructive/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Deactivate
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && rewards.length === 0 && (
          <div className="py-16 text-center">
            <Gift className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
            <h3 className="mb-2">No active rewards yet</h3>
            <p className="mb-6 text-muted-foreground">
              Create rewards your child can work towards.
            </p>
            <Button variant="primary" onClick={() => setShowForm(true)}>
              Create First Reward
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
