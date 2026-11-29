import { ReputationProfile } from "@/components/reputation-profile";
import {
  getReputationMetrics,
  getWalletPublicProfile,
} from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ wallet: string }>;
}) {
  const { wallet: encodedWallet } = await params;
  const wallet = decodeURIComponent(encodedWallet);
  const [profile, userProfile] = await Promise.all([
    getReputationMetrics(wallet),
    getWalletPublicProfile(wallet),
  ]);

  return (
    <ReputationProfile
      wallet={wallet}
      profile={profile}
      initialUserProfile={userProfile}
    />
  );
}
