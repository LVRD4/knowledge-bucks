import { KidDashboard } from "@/components/curriculum/KidDashboard";
import { getAllCurriculumLevels } from "@/src/lib/curriculum/queries";

export const dynamic = "force-dynamic";

export default async function KidHomePage() {
  const levels = await getAllCurriculumLevels();

  return (
    <div className="min-h-screen p-6 pb-24 lg:pb-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm text-primary">Student Dashboard</p>
          <h1 className="mt-2">Your Home</h1>
          <p className="mt-2 text-muted-foreground">
            Track your progress, jump into lessons, and manage your K-Bucks.
          </p>
        </header>

        <KidDashboard levels={levels} />
      </div>
    </div>
  );
}
