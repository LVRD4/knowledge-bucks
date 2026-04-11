"use client";

import { FormEvent, useEffect, useState } from "react";

type Child = {
  id: string;
  displayName: string;
  age: number | null;
  learningLevel: string;
  kbucksBalance: number;
  createdAt: string;
};

export default function ParentChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void fetch("/api/children", { method: "GET" })
      .then(async (response) => {
        const body = await response.json();

        if (cancelled) {
          return;
        }

        if (!response.ok) {
          setError(body?.error?.message ?? "Failed to load children.");
          setLoading(false);
          return;
        }

        setChildren(body.data.children ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setError("Failed to load children.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      displayName: String(formData.get("displayName") ?? ""),
      age:
        formData.get("age") && String(formData.get("age")).trim().length > 0
          ? Number(formData.get("age"))
          : undefined,
      learningLevel: String(formData.get("learningLevel") ?? "beginner"),
    };

    const response = await fetch("/api/children", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok) {
      setError(body?.error?.message ?? "Failed to create child profile.");
      setSubmitting(false);
      return;
    }

    const child = body.data.child as Child;
    setChildren((prev) => [child, ...prev]);
    setSubmitting(false);
    (event.currentTarget as HTMLFormElement).reset();
  }

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <h2 className="mb-2">Child Profiles</h2>
          <p className="text-muted-foreground">
            Parents create and manage all child accounts from here.
          </p>
        </header>

        <section className="mb-8 rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4">Add Child Profile</h3>
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
            <div>
              <label className="mb-2 block text-sm text-foreground" htmlFor="displayName">
                Child name
              </label>
              <input
                id="displayName"
                name="displayName"
                required
                className="w-full rounded-xl border border-border bg-input-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-foreground" htmlFor="age">
                Age
              </label>
              <input
                id="age"
                name="age"
                type="number"
                min={5}
                max={18}
                className="w-full rounded-xl border border-border bg-input-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                className="mb-2 block text-sm text-foreground"
                htmlFor="learningLevel"
              >
                Learning level
              </label>
              <select
                id="learningLevel"
                name="learningLevel"
                defaultValue="beginner"
                className="w-full rounded-xl border border-border bg-input-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-primary px-4 py-3 text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Creating profile..." : "Create Child Profile"}
              </button>
            </div>
          </form>
          {error && (
            <p className="mt-4 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4">Managed Children</h3>
          {loading ? (
            <p className="text-muted-foreground">Loading children...</p>
          ) : children.length === 0 ? (
            <p className="text-muted-foreground">
              No child profiles yet. Create one above to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {children.map((child) => (
                <article
                  key={child.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background p-4"
                >
                  <div>
                    <p className="font-medium text-foreground">{child.displayName}</p>
                    <p className="text-sm text-muted-foreground">
                      Level: {child.learningLevel}
                      {child.age ? ` • Age ${child.age}` : ""}
                    </p>
                  </div>
                  <p className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                    {child.kbucksBalance} K-Bucks
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
