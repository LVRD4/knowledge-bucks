"use client";

import { CheckCircle, Circle, Coins, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

const topics = [
  {
    id: "needs-wants",
    title: "Needs vs Wants",
    lessons: 5,
    kbucks: 50,
    unlocked: true,
    completed: false,
  },
  {
    id: "saving",
    title: "Saving Money",
    lessons: 6,
    kbucks: 60,
    unlocked: true,
    completed: false,
  },
  {
    id: "earning",
    title: "Ways to Earn",
    lessons: 5,
    kbucks: 50,
    unlocked: false,
    completed: false,
  },
  {
    id: "budgeting",
    title: "Smart Budgeting",
    lessons: 7,
    kbucks: 70,
    unlocked: false,
    completed: false,
  },
  {
    id: "goals",
    title: "Setting Goals",
    lessons: 5,
    kbucks: 50,
    unlocked: false,
    completed: false,
  },
];

export function LearningRoadmapScreen() {
  const router = useRouter();

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h2 className="mb-2">Your Learning Path</h2>
          <p className="text-muted-foreground">
            Complete lessons to unlock new topics and earn K-Bucks
          </p>
        </div>

        <div className="relative">
          <div className="absolute bottom-0 left-8 top-0 hidden w-1 bg-border lg:block" />

          <div className="space-y-6">
            {topics.map((topic) => (
              <div key={topic.id} className="relative">
                <button
                  onClick={() => topic.unlocked && router.push(`/lesson/${topic.id}`)}
                  disabled={!topic.unlocked}
                  className={`w-full rounded-2xl border-2 bg-card p-6 text-left transition-all ${
                    topic.unlocked
                      ? "cursor-pointer border-border hover:border-primary"
                      : "cursor-not-allowed border-border opacity-60"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl ${
                        topic.completed
                          ? "bg-success/10"
                          : topic.unlocked
                          ? "bg-primary/10"
                          : "bg-muted"
                      }`}
                    >
                      {topic.completed ? (
                        <CheckCircle className="h-8 w-8 text-success" />
                      ) : topic.unlocked ? (
                        <Circle className="h-8 w-8 text-primary" />
                      ) : (
                        <Lock className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="mb-2">{topic.title}</h3>
                      <div className="flex flex-wrap gap-3 text-muted-foreground">
                        <span>{topic.lessons} lessons</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Coins className="h-4 w-4 text-accent" />
                          {topic.kbucks} K-Bucks
                        </span>
                      </div>
                    </div>

                    {!topic.unlocked && (
                      <div className="rounded-full bg-muted px-3 py-1 text-muted-foreground">
                        Locked
                      </div>
                    )}
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
