"use client";

import { CheckCircle, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/kb/button";
import { KBucksAnimation } from "@/components/kb/kbucks-animation";

type LessonData = {
  title: string;
  scenario: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  kbucks: number;
};

const lessonContent: Record<string, LessonData> = {
  "needs-wants": {
    title: "Understanding Needs vs Wants",
    scenario:
      "Sarah has $30. She needs new shoes for school (they cost $25) and wants a new video game ($30). What should she do?",
    question: "What's the best choice for Sarah?",
    options: [
      "Buy the video game first",
      "Buy the shoes since she needs them",
      "Ask for more money to buy both",
      "Don't buy anything",
    ],
    correct: 1,
    explanation:
      "Great choice! Needs come before wants. Sarah needs shoes for school, so that's the smart priority.",
    kbucks: 10,
  },
  saving: {
    title: "The Power of Saving",
    scenario:
      "You want to buy a bike that costs $100. You get $10 allowance each week. If you save all of it, how long until you can buy the bike?",
    question: "How many weeks do you need to save?",
    options: ["5 weeks", "10 weeks", "15 weeks", "20 weeks"],
    correct: 1,
    explanation:
      "Correct! $100 ÷ $10 per week = 10 weeks. Saving consistently helps you reach your goals!",
    kbucks: 10,
  },
};

interface LessonScreenProps {
  topicId: string;
}

export function LessonScreen({ topicId }: LessonScreenProps) {
  const router = useRouter();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showReward, setShowReward] = useState(false);

  const lesson = lessonContent[topicId] ?? lessonContent["needs-wants"];

  const handleSubmit = () => {
    setShowFeedback(true);
    if (selectedAnswer === lesson.correct) {
      setTimeout(() => {
        setShowReward(true);
      }, 1000);
    }
  };

  const handleContinue = () => {
    router.push(`/quiz-complete?kbucks=${lesson.kbucks}`);
  };

  const isCorrect = selectedAnswer === lesson.correct;

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h2 className="mb-2">{lesson.title}</h2>
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-1/3 bg-primary" />
          </div>
          <p className="mt-2 text-muted-foreground">Lesson 1 of 3</p>
        </div>

        <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-6">
          <p className="text-foreground">{lesson.scenario}</p>
        </div>

        <div className="mb-6 rounded-2xl border border-border bg-card p-6 lg:p-8">
          <h3 className="mb-6">{lesson.question}</h3>

          <div className="mb-6 space-y-3">
            {lesson.options.map((option, index) => (
              <button
                key={option}
                onClick={() => !showFeedback && setSelectedAnswer(index)}
                disabled={showFeedback}
                className={`w-full rounded-xl border-2 p-4 text-left transition-all ${
                  showFeedback && index === lesson.correct
                    ? "border-success bg-success/5"
                    : showFeedback && selectedAnswer === index
                    ? "border-destructive bg-destructive/5"
                    : selectedAnswer === index
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                } ${showFeedback ? "cursor-default" : ""}`}
              >
                <div className="flex items-center gap-3">
                  {showFeedback && index === lesson.correct && (
                    <CheckCircle className="h-5 w-5 flex-shrink-0 text-success" />
                  )}
                  {showFeedback &&
                    selectedAnswer === index &&
                    index !== lesson.correct && (
                      <XCircle className="h-5 w-5 flex-shrink-0 text-destructive" />
                    )}
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </div>

          {showFeedback && (
            <div className={`rounded-xl p-4 ${isCorrect ? "bg-success/10" : "bg-muted"}`}>
              <p className="text-foreground">{lesson.explanation}</p>
            </div>
          )}
        </div>

        {showReward && (
          <div className="mb-6 flex justify-center">
            <KBucksAnimation amount={lesson.kbucks} />
          </div>
        )}

        {!showFeedback ? (
          <Button
            variant="primary"
            className="w-full"
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
          >
            Submit Answer
          </Button>
        ) : (
          <Button variant="primary" className="w-full" onClick={handleContinue}>
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}
