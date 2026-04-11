"use client";

import { Activity, Award, Target, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const weeklyData = [
  { day: "Mon", kbucks: 10 },
  { day: "Tue", kbucks: 20 },
  { day: "Wed", kbucks: 15 },
  { day: "Thu", kbucks: 25 },
  { day: "Fri", kbucks: 30 },
  { day: "Sat", kbucks: 10 },
  { day: "Sun", kbucks: 5 },
];

const topicStrengths = [
  { topic: "Needs vs Wants", score: 90, status: "strong" },
  { topic: "Saving Money", score: 85, status: "strong" },
  { topic: "Ways to Earn", score: 65, status: "moderate" },
  { topic: "Smart Budgeting", score: 45, status: "weak" },
] as const;

export function LearningInsightsScreen() {
  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h2 className="mb-2">Learning Insights</h2>
          <p className="text-muted-foreground">
            Detailed progress and performance analysis
          </p>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10">
                <Award className="h-5 w-5 text-success" />
              </div>
              <h4>Average Score</h4>
            </div>
            <div className="mb-1 text-4xl text-foreground">87%</div>
            <p className="text-success">+5% from last week</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <h4>Study Streak</h4>
            </div>
            <div className="mb-1 text-4xl text-foreground">7 days</div>
            <p className="text-muted-foreground">Keep it up!</p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
              <h4>Total K-Bucks Earned</h4>
            </div>
            <div className="mb-1 text-4xl text-foreground">450</div>
            <p className="text-muted-foreground">All time</p>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-6">Weekly K-Bucks Earned</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="day" stroke="#64697a" />
              <YAxis stroke="#64697a" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "0.75rem",
                }}
              />
              <Bar dataKey="kbucks" fill="#5b4cfa" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-6 flex items-center gap-3">
            <Target className="h-6 w-6 text-primary" />
            <h3>Topic Performance</h3>
          </div>

          <div className="space-y-4">
            {topicStrengths.map((topic) => (
              <div key={topic.topic}>
                <div className="mb-2 flex items-center justify-between">
                  <h4>{topic.topic}</h4>
                  <span className="text-foreground">{topic.score}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full transition-all ${
                      topic.status === "strong"
                        ? "bg-success"
                        : topic.status === "moderate"
                        ? "bg-warning"
                        : "bg-destructive"
                    }`}
                    style={{ width: `${topic.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <h4 className="mb-3">Suggested Focus Areas</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <p>Practice more budgeting scenarios</p>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <p>Review ways to earn money concepts</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
