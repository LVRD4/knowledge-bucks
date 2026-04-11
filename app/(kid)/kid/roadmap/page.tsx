import { LevelCard } from "@/components/curriculum/LevelCard";
import { getAllCurriculumLevels } from "@/src/lib/curriculum/queries";

export const dynamic = "force-dynamic";

export default async function KidRoadmapPage() {
  const levels = await getAllCurriculumLevels();

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="text-sm text-primary">Knowledge Bucks</p>
          <h1 className="mt-2">Learning Roadmap</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Complete lessons, finish capstones, and earn K-Bucks while building real
            financial skills.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {levels.map((level) => (
            <LevelCard key={level.id} level={level} href={`/kid/levels/${level.slug}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
