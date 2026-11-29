"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import SiteHeader from "@/components/site-header";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Plus,
  Check,
  CircleUserRound,
  Copy,
} from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import type { ReputationMetrics, WalletPublicProfile } from "@/lib/marketplace";
import { useTranslation } from "@/components/language-provider";
import { PAGE_MAIN } from "@/lib/ui";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function ReputationProfile({
  wallet,
  profile,
  initialUserProfile,
}: {
  wallet: string;
  profile: ReputationMetrics | null;
  initialUserProfile?: WalletPublicProfile;
}) {
  const { translate: t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const [avatarUrl] = useState<string | null>(
    initialUserProfile?.avatar_url ?? null,
  );
  const [githubUsername] = useState<string | null>(
    initialUserProfile?.github_username ?? null,
  );
  const [displayName] = useState<string | null>(
    initialUserProfile?.display_name?.trim() || null,
  );

  const hasActivity = Boolean(
    profile &&
      (profile.bounties_completed ||
        profile.bounties_failed ||
        profile.reviews_completed ||
        profile.arbitrations_cast ||
        Number(profile.total_earned_lamports ?? 0) > 0),
  );

  const shownAvatar = avatarUrl;
  const headingName =
    displayName ||
    (githubUsername ? `@${githubUsername}` : null) ||
    (hasActivity
      ? t("reputation.contributor")
      : t("reputation.newContributor"));

  async function copyWallet() {
    try {
      await navigator.clipboard.writeText(wallet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: headingName || wallet,
            identifier: wallet,
            url: `/profile/${wallet}`,
            ...(shownAvatar ? { image: shownAvatar } : {}),
            ...(githubUsername
              ? { sameAs: `https://github.com/${githubUsername}` }
              : {}),
          }),
        }}
      />
      <div className="mx-auto w-full max-w-230 flex-1 py-10 sm:py-12">
        <Link
          href="/bounties"
          className="inline-flex items-center gap-2 text-xs text-[#71766e] no-underline hover:text-[#171a15]"
        >
          <ArrowLeft size={15} /> {t("reputation.allBounties")}
        </Link>

        <section className="flex flex-wrap items-start gap-5 border-b border-line py-8">
          {/* Profile picture at the left side */}
          <div className="inline-flex size-16 shrink-0 relative items-center justify-center overflow-hidden rounded-full border border-[#e6e9e3] bg-[#f8f9f7] text-[#3d4538] mt-0.5">
            {shownAvatar ? (
              <Image
                src={shownAvatar}
                alt=""
                referrerPolicy="no-referrer"
                fill
                sizes="(max-width: 64px) 64px, 120px"
                className="object-cover"
                priority
              />
            ) : (
              <CircleUserRound size={32} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {/* Name and GitHub on the same line */}
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="m-0 text-[28px] font-semibold font-headings tracking-[-1.2px] text-[#171a15]">
                {headingName}
              </h1>
              {githubUsername && (
                <a
                  href={`https://github.com/${encodeURIComponent(githubUsername)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GitHub: @${githubUsername}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e5dd] bg-[#f4f5f2] px-2.5 py-0.5 text-xs text-[#242820] no-underline hover:border-[#171a15] hover:text-[#171a15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                >
                  <SiGithub size={12} /> @{githubUsername}
                </a>
              )}
            </div>

            {/* Wallet address below */}
            <div className="mt-1.5 flex items-center gap-2">
              <p className="m-0 truncate font-mono text-xs text-muted">
                {wallet}
              </p>
              <button
                type="button"
                onClick={() => void copyWallet()}
                aria-label={t("wallet.copyAddress")}
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-[#41463d] hover:border-[#171a15]"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-start gap-2.5 mt-0.5">
            {hasActivity && (
              <span className="group relative inline-flex items-center rounded-full border border-[#cfe3c5] bg-[#f0f5ec] p-1.5 text-[#4d8437]">
                <BadgeCheck
                  size={16}
                  aria-label={t("reputation.onChainActivity")}
                  role="img"
                />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute right-0 top-full z-10 mt-2 whitespace-nowrap rounded border border-[#cfe3c5] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#3f6f2a] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  {t("reputation.onChainActivity")}
                </span>
              </span>
            )}
          </div>
        </section>

        {hasActivity ? (
          <>
            <div className="grid grid-cols-3 gap-4 border-b border-line py-8 max-[760px]:grid-cols-1">
              <article className="flex flex-col gap-1.5 border border-line bg-white p-5">
                <span className="text-[11px] text-muted">
                  {t("reputation.bountiesCompleted")}
                </span>
                <strong className="text-[28px] font-semibold tabular-nums tracking-[-1px] text-[#171a15]">
                  {profile?.bounties_completed ?? 0}
                </strong>
                <small className="text-[11px] text-[#8a8e85]">
                  {t("reputation.recordedOnProfile")}
                </small>
              </article>
              <article className="flex flex-col gap-1.5 border border-line bg-white p-5">
                <span className="text-[11px] text-muted">
                  {t("reputation.earned")}
                </span>
                <strong className="text-[28px] font-semibold tabular-nums tracking-[-1px] text-[#171a15]">
                  {(
                    Number(profile?.total_earned_lamports ?? 0) / 1_000_000_000
                  ).toLocaleString("en-US", { maximumFractionDigits: 4 })}{" "}
                  <em className="not-italic text-sm text-[#548f3c]">SOL</em>
                </strong>
                <small className="text-[11px] text-[#8a8e85]">
                  {t("reputation.releasedFromEscrow")}
                </small>
              </article>
              <article className="flex flex-col gap-1.5 border border-line bg-white p-5">
                <span className="text-[11px] text-muted">
                  {t("reputation.reviewsActivity")}
                </span>
                <strong className="text-[28px] font-semibold tabular-nums tracking-[-1px] text-[#171a15]">
                  {(profile?.reviews_completed ?? 0) +
                    (profile?.arbitrations_cast ?? 0)}
                </strong>
                <small className="text-[11px] tabular-nums text-[#8a8e85]">
                  {t("reputation.reviewsAndArbitrations", {
                    reviews: profile?.reviews_completed ?? 0,
                    arbitrations: profile?.arbitrations_cast ?? 0,
                  })}
                </small>
              </article>
            </div>
            <section className="flex flex-col items-start gap-4 py-8">
              <div>
                <h2 className="m-0 mt-1 text-xl font-semibold font-headings tracking-[-0.5px] text-[#171a15]">
                  {t("reputation.workThatSpeaksForItself")}
                </h2>
              </div>
              <p className="m-0 max-w-135 text-xs leading-relaxed text-[#646a60]">
                {t("reputation.countsReflect")}
              </p>
              <Link
                href="/bounties"
                className="inline-flex min-h-10.5 items-center gap-2 bg-[#171a15] px-4 text-xs text-white no-underline transition-colors duration-180 hover:bg-[#30372c]"
              >
                {t("reputation.exploreOpenBounties")} <ArrowUpRight size={15} />
              </Link>
            </section>
          </>
        ) : (
          <section className="flex min-h-60 flex-col items-start justify-center gap-3 border-b border-line py-12">
            <span
              aria-hidden="true"
              className="grid size-11 place-items-center rounded-full bg-[#eaf3e4] text-[#3f7a2a]"
            >
              <CircleUserRound size={21} />
            </span>
            <h2 className="m-0 text-lg font-semibold font-headings text-[#171a15]">
              {t("reputation.noActivityYet")}
            </h2>
            <p className="m-0 max-w-115 text-xs leading-relaxed text-[#646a60]">
              {t("reputation.noActivityHint")}
            </p>
            <Link
              href="/bounties/new"
              className="mt-2 inline-flex min-h-10.5 items-center gap-2 bg-[#171a15] px-4 text-xs text-white no-underline transition-colors duration-180 hover:bg-[#30372c]"
            >
              <Plus size={15} aria-hidden="true" /> {t("nav.newBounty")}
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
