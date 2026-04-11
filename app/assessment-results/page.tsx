import { AssessmentResultsScreen } from "@/components/screens/assessment-results-screen";

type AssessmentResultsQuery = {
  score?: string | string[];
  total?: string | string[];
};

const getSingleQueryValue = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const toNumberOrDefault = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export default async function AssessmentResultsPage({
  searchParams,
}: {
  searchParams: Promise<AssessmentResultsQuery>;
}) {
  const query = await searchParams;
  const score = toNumberOrDefault(getSingleQueryValue(query.score), 0);
  const total = toNumberOrDefault(getSingleQueryValue(query.total), 5);

  return <AssessmentResultsScreen score={score} total={total} />;
}
