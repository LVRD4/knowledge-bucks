import { LessonScreen } from "@/components/screens/lesson-screen";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;

  return <LessonScreen topicId={topicId} />;
}
