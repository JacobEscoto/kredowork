import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import {
  BountyDetail,
  type BountyChainRecord,
} from "@/components/bounty-detail";
import { getBountyById } from "@/lib/bounties";

export const dynamic = "force-dynamic";

type BountyPageProps = { params: Promise<{ id: string }> };

async function hasVerifiedAccountWallet(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return false;

  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: { getAll: () => cookieStore.getAll() },
    });
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) return false;

    const { data: identity } = await supabase
      .from("user_identities")
      .select("provider_subject")
      .eq("user_id", userId)
      .eq("provider", "solana_wallet")
      .maybeSingle();

    return Boolean(identity?.provider_subject);
  } catch {
    return false;
  }
}

async function getBountyChainRecord(
  id: string,
): Promise<BountyChainRecord | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) return null;

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const { data } = await supabase
    .from("bounties")
    .select(
      "id, bounty_pda, workspace_pda, creator_pubkey, contributor_pubkey, delivery_hash, delivery_payload, spec_payload, status, global_deadline_ts",
    )
    .eq(isUuid ? "id" : "bounty_pda", id)
    .maybeSingle();

  return (data as BountyChainRecord | null) ?? null;
}

export async function generateMetadata({
  params,
}: BountyPageProps): Promise<Metadata> {
  const { id } = await params;
  const bounty = await getBountyById(id);

  if (!bounty) {
    return {
      title: "Tarea no encontrada",
      robots: { index: false, follow: false },
    };
  }

  const canonical = `/bounties/${encodeURIComponent(bounty.id)}`;
  const description = bounty.description.slice(0, 160);

  return {
    title: bounty.title,
    description,
    alternates: { canonical },
    openGraph: {
      title: bounty.title,
      description,
      url: canonical,
      type: "article",
    },
    twitter: { card: "summary", title: bounty.title, description },
  };
}

export default async function BountyDetailPage({ params }: BountyPageProps) {
  const { id } = await params;
  const [bounty, chainRecord, accountWalletVerified] = await Promise.all([
    getBountyById(id),
    getBountyChainRecord(id),
    hasVerifiedAccountWallet(),
  ]);
  if (!bounty) notFound();
  return (
    <BountyDetail
      bounty={bounty}
      chainRecord={chainRecord}
      accountWalletVerified={accountWalletVerified}
    />
  );
}
