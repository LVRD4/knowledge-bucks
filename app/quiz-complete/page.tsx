import { QuizCompleteScreen } from "@/components/screens/quiz-complete-screen";

type QuizCompleteQuery = {
  kbucks?: string | string[];
};

const getSingleQueryValue = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const toNumberOrDefault = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export default async function QuizCompletePage({
  searchParams,
}: {
  searchParams: Promise<QuizCompleteQuery>;
}) {
  const query = await searchParams;
  const kbucks = toNumberOrDefault(getSingleQueryValue(query.kbucks), 30);

  return <QuizCompleteScreen kbucks={kbucks} />;
}
