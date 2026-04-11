import { RewardRequestScreen } from "@/components/screens/reward-request-screen";

export default async function RewardRequestPage({
  params,
}: {
  params: Promise<{ rewardId: string }>;
}) {
  const { rewardId } = await params;

  return <RewardRequestScreen rewardId={rewardId} />;
}
