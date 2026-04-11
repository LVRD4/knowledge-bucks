"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/kb/button";
import { ProgressBar } from "@/components/kb/progress-bar";

const questions = [
  {
    id: 1,
    question:
      "You have $20. A toy costs $15 and a book costs $12. What should you consider?",
    options: [
      "Buy the toy because it's cheaper",
      "Buy the book because books are better",
      "Check if you have enough for both",
      "Ask for more money",
    ],
    correct: 2,
  },
  {
    id: 2,
    question: "What does 'saving money' mean?",
    options: [
      "Spending money on sale items",
      "Keeping money to use later",
      "Giving money to friends",
      "Hiding money under your bed",
    ],
    correct: 1,
  },
  {
    id: 3,
    question: "Which is a 'need' rather than a 'want'?",
    options: ["Video game", "Candy", "Healthy food", "Toys"],
    correct: 2,
  },
  {
    id: 4,
    question: "You earn $10 for doing chores. What's a smart choice?",
    options: [
      "Spend it all immediately",
      "Save some and spend some",
      "Lose it",
      "Give it all away",
    ],
    correct: 1,
  },
  {
    id: 5,
    question: "What is a budget?",
    options: [
      "A plan for how to use your money",
      "A type of wallet",
      "Money from parents",
      "A savings account",
    ],
    correct: 0,
  },
];

export function AssessmentScreen() {
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);

  const question = questions[currentQuestion];
  const isLastQuestion = currentQuestion === questions.length - 1;

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...answers, selectedAnswer];

    if (isLastQuestion) {
      const score = newAnswers.filter(
        (answer, index) => answer === questions[index]?.correct
      ).length;

      router.push(`/assessment-results?score=${score}&total=${questions.length}`);
      return;
    }

    setAnswers(newAnswers);
    setCurrentQuestion((prev) => prev + 1);
    setSelectedAnswer(null);
  };

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h2 className="mb-6">Financial Skills Assessment</h2>
          <ProgressBar
            current={currentQuestion + 1}
            total={questions.length}
            label="Progress"
          />
        </div>

        <div className="mb-6 rounded-2xl border border-border bg-card p-6 lg:p-8">
          <h3 className="mb-6">{question.question}</h3>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={option}
                onClick={() => setSelectedAnswer(index)}
                className={`w-full rounded-xl border-2 p-4 text-left transition-all ${
                  selectedAnswer === index
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="primary"
          className="w-full"
          onClick={handleNext}
          disabled={selectedAnswer === null}
        >
          {isLastQuestion ? "See Results" : "Next Question"}
        </Button>
      </div>
    </div>
  );
}
