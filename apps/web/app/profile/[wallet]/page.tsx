import { Metadata } from "next";
import { headers } from "next/headers";
import { ReputationProfile } from "@/components/reputation-profile";
import {
  getReputationMetrics,
  getWalletPublicProfile,
} from "@/lib/marketplace";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/translations";

const PROFILE_META: Record<
  string,
  {
    title: (wallet: string) => string;
    description: (wallet: string) => string;
  }
> = {
  en: {
    title: (wallet) => `${wallet.slice(0, 6)}…${wallet.slice(-4)} | Profile`,
    description: (wallet) =>
      `View the on-chain reputation and delivery history of Solana wallet ${wallet}. Completed bounties, earnings, reviews, and arbitrations on KredoWork Devnet.`,
  },
  es: {
    title: (wallet) => `${wallet.slice(0, 6)}…${wallet.slice(-4)} | Perfil`,
    description: (wallet) =>
      `Consulta el historial on-chain y la reputación de la wallet de Solana ${wallet}. Tareas completadas, ganancias, revisiones y arbitrajes en KredoWork Devnet.`,
  },
  fr: {
    title: (wallet) => `${wallet.slice(0, 6)}…${wallet.slice(-4)} | Profil`,
    description: (wallet) =>
      `Consultez l'historique on-chain et la réputation du wallet Solana ${wallet}. Missions terminées, gains, revues et arbitrages sur KredoWork Devnet.`,
  },
};

type HeadersLike = {
  get: (key: string) => string | null;
};

function detectLocale(headersList: HeadersLike): string {
  const acceptLanguage = (
    headersList.get("accept-language") || ""
  ).toLowerCase();
  for (const locale of LOCALES) {
    if (acceptLanguage.includes(locale)) return locale;
  }
  return DEFAULT_LOCALE;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ wallet: string }>;
}): Promise<Metadata> {
  const headersList = await headers();
  const locale = detectLocale(headersList);
  const { wallet: encodedWallet } = await params;
  const wallet = decodeURIComponent(encodedWallet);
  const short = `${wallet.slice(0, 6)}…${wallet.slice(-4)}`;
  const meta = PROFILE_META[locale] ?? PROFILE_META[DEFAULT_LOCALE];
  const ogLocale =
    locale === "es" ? "es_ES" : locale === "en" ? "en_US" : "fr_FR";

  return {
    title: meta.title(short),
    description: meta.description(wallet),
    alternates: {
      canonical: `/profile/${wallet}`,
      languages: Object.fromEntries(
        LOCALES.map((l) => [l, `/profile/${wallet}`]),
      ),
    },
    openGraph: {
      title: meta.title(short),
      description: meta.description(wallet),
      type: "profile",
      url: `/profile/${wallet}`,
      locale: ogLocale,
      siteName: "KredoWork",
      images: [
        {
          url: "/opengraph-image.png",
          width: 1200,
          height: 630,
          alt: `KredoWork profile — ${short}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title(short),
      description: meta.description(wallet),
      images: ["/opengraph-image.png"],
    },
    robots: { index: true, follow: true },
  };
}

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
