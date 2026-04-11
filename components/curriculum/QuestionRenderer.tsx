"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { CurriculumQuestionSeed } from "@/src/types/curriculum";

interface QuestionRendererProps {
  question: CurriculumQuestionSeed;
  index: number;
  onSubmitted?: (result: { questionId: string; isCorrect: boolean }) => void;
}

function normalizeValue(value: unknown) {
  if (typeof value === "string") return value.trim().toLowerCase();
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value ?? "").trim().toLowerCase();
}

function evaluateAnswer(
  question: CurriculumQuestionSeed,
  answer: string | string[]
): boolean {
  if (question.type === "short_numeric") {
    const expected = Number(question.correctAnswer);
    const actual = Number(answer);
    if (Number.isNaN(expected) || Number.isNaN(actual)) return false;
    return expected === actual;
  }

  if (question.type === "select_all_that_apply") {
    const expected = Array.isArray(question.correctAnswer)
      ? question.correctAnswer
      : [question.correctAnswer];
    const expectedSet = new Set(expected.map(normalizeValue));
    const actualSet = new Set((Array.isArray(answer) ? answer : []).map(normalizeValue));
    if (expectedSet.size !== actualSet.size) return false;

    for (const value of expectedSet) {
      if (!actualSet.has(value)) return false;
    }

    return true;
  }

  return normalizeValue(question.correctAnswer) === normalizeValue(answer);
}

function isCorrectOption(question: CurriculumQuestionSeed, option: string) {
  if (Array.isArray(question.correctAnswer)) {
    return question.correctAnswer.map(normalizeValue).includes(normalizeValue(option));
  }

  return normalizeValue(question.correctAnswer) === normalizeValue(option);
}

export function QuestionRenderer({ question, index, onSubmitted }: QuestionRendererProps) {
  const [singleAnswer, setSingleAnswer] = useState<string>("");
  const [multiAnswer, setMultiAnswer] = useState<string[]>([]);
  const [numericAnswer, setNumericAnswer] = useState<string>("");
  const [submitted, setSubmitted] = useState<null | { isCorrect: boolean }>(null);

  const questionTypeLabel = useMemo(() => {
    if (question.type === "true_false") return "True/False";
    if (question.type === "select_all_that_apply") return "Select all that apply";
    if (question.type === "short_numeric") return "Numeric";
    if (question.type === "scenario_choice") return "Scenario";
    return "Multiple choice";
  }, [question.type]);

  const currentAnswer = useMemo(() => {
    if (question.type === "select_all_that_apply") return multiAnswer;
    if (question.type === "short_numeric") return numericAnswer;
    return singleAnswer;
  }, [multiAnswer, numericAnswer, question.type, singleAnswer]);

  const canSubmit = useMemo(() => {
    if (submitted) return false;
    if (question.type === "select_all_that_apply") return multiAnswer.length > 0;
    if (question.type === "short_numeric") return numericAnswer.trim().length > 0;
    return singleAnswer.trim().length > 0;
  }, [multiAnswer.length, numericAnswer, question.type, singleAnswer, submitted]);

  function submitAnswer() {
    const isCorrect = evaluateAnswer(question, currentAnswer);
    setSubmitted({ isCorrect });
    onSubmitted?.({ questionId: question.id, isCorrect });
  }

  function toggleMultiChoice(option: string) {
    if (submitted) return;
    setMultiAnswer((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  }

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base">
          Question {index}
        </h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
          {questionTypeLabel}
        </span>
      </div>

      <p className="text-foreground">{question.prompt}</p>

      {question.scenario && (
        <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm text-foreground">
          {question.scenario}
        </div>
      )}

      {question.type === "short_numeric" ? (
        <div className="mt-4">
          <label htmlFor={`question-${question.id}`} className="mb-2 block text-sm text-muted-foreground">
            Enter your answer
          </label>
          <input
            id={`question-${question.id}`}
            type="number"
            inputMode="numeric"
            value={numericAnswer}
            disabled={Boolean(submitted)}
            onChange={(event) => setNumericAnswer(event.target.value)}
            className="w-full rounded-xl border border-border bg-input-background px-4 py-3 outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-70"
          />
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {question.choices.map((option) => {
            const selected =
              question.type === "select_all_that_apply"
                ? multiAnswer.includes(option)
                : singleAnswer === option;
            const correctOption = submitted ? isCorrectOption(question, option) : false;
            const selectedWrong = Boolean(submitted) && selected && !correctOption;

            return (
              <button
                key={`${question.id}-${option}`}
                type="button"
                disabled={Boolean(submitted)}
                onClick={() =>
                  question.type === "select_all_that_apply"
                    ? toggleMultiChoice(option)
                    : setSingleAnswer(option)
                }
                className={`w-full rounded-xl border-2 p-3 text-left transition ${
                  correctOption
                    ? "border-success bg-success/10"
                    : selectedWrong
                      ? "border-destructive bg-destructive/10"
                      : selected
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/40"
                } ${submitted ? "cursor-default" : ""}`}
              >
                <span className="flex items-center gap-3">
                  {question.type === "select_all_that_apply" && (
                    <input
                      type="checkbox"
                      readOnly
                      checked={selected}
                      className="h-4 w-4 accent-primary"
                    />
                  )}
                  <span>{option}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4">
        {!submitted ? (
          <button
            type="button"
            disabled={!canSubmit}
            onClick={submitAnswer}
            className="rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit answer
          </button>
        ) : (
          <div
            className={`rounded-xl border p-4 ${
              submitted.isCorrect
                ? "border-success/30 bg-success/10"
                : "border-destructive/30 bg-destructive/10"
            }`}
          >
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              {submitted.isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-success">Correct</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-destructive" />
                  <span className="text-destructive">Not quite</span>
                </>
              )}
            </div>
            <p className="text-sm text-foreground">{question.explanation}</p>
          </div>
        )}
      </div>
    </article>
  );
}
