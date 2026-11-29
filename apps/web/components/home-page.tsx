"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  ExternalLink,
  FileCode2,
  Gavel,
  Lock,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import SiteHeader from "@/components/site-header";
import Brand from "@/components/brand";
import { useTranslation } from "@/components/language-provider";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PAGE_MAIN } from "@/lib/ui";

const PROGRAM_ID = "2xudVYfkKXUSF5vdbhgXpV3bG8m479iE2xG2EyLi8o3j";

export type LandingStats = {
  openCount: number;
  completedCount: number;
  totalSolLocked: number;
};

interface HomePageProps {
  isAuthenticated?: boolean;
  stats?: LandingStats;
}

const LIFECYCLE_STEPS = [
  {
    step: "01",
    icon: Lock,
    title: "Lock reward & SHA-256 spec",
    description:
      "Sponsors configure a workspace with custom reviewer quorums and lock SOL inside an isolated Program Derived Address vault before work begins.",
  },
  {
    step: "02",
    icon: FileCode2,
    title: "Submit & anchor deliverable",
    description:
      "Contributors ship code and submit a pull request. KredoWork hashes the delivery payload client-side and anchors the digest on Solana Devnet.",
  },
  {
    step: "03",
    icon: Users,
    title: "Quorum review & challenge window",
    description:
      "Authorized reviewers sign off on-chain. Reaching quorum opens a transparent optimistic window where anyone can contest invalid approvals.",
  },
  {
    step: "04",
    icon: Coins,
    title: "Permissionless settlement",
    description:
      "Once the challenge window closes uncontested, any wallet can execute finalize payout—releasing escrowed SOL and updating on-chain reputation.",
  },
];

export default function HomePage({
  isAuthenticated = false,
  stats,
}: HomePageProps) {
  const { translate: t } = useTranslation();
  const [loggedIn, setLoggedIn] = useState(isAuthenticated);

  useEffect(() => {
    const supabase = supabaseBrowser;

    supabase.auth.getUser().then(({ data: { user } }) => {
      setLoggedIn(Boolean(user));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(Boolean(session?.user));
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />

      {/* Hero */}
      <section className="grid min-h-138.75 grid-cols-[minmax(0,1.1fr)_minmax(350px,0.9fr)] items-center gap-12.5 border-b border-line pb-14.5 pt-10.5 max-[1050px]:gap-7 max-[840px]:grid-cols-1 max-[840px]:gap-8 max-[840px]:pb-8.5 max-[840px]:pt-12.5">
        <div className="max-w-152.5">
          <h1 className="m-0 text-[clamp(48px,6.2vw,78px)] font-semibold leading-[0.99] tracking-[-5.5px] text-[#171a15] max-[1050px]:text-[clamp(50px,6vw,68px)] max-[840px]:text-[clamp(48px,10vw,68px)] max-[840px]:tracking-[-3.7px] max-[460px]:text-[44px] max-[460px]:tracking-[-2.8px]">
            {t("home.workOpen")}
            <br />
            {t("home.deserves")}{" "}
            <span className="text-[#69b94c]">{t("home.rewards")}</span>
          </h1>

          <p className="mt-6.5 max-w-122.5 text-[14px] leading-[1.85] text-[#63685f] max-[840px]:text-[13px]">
            {t("home.lede")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4 max-[460px]:flex-col max-[460px]:items-stretch">
            <Link
              className="inline-flex min-h-11.5 items-center justify-center gap-3 rounded-md bg-[#171a15] px-5 text-xs font-medium text-white no-underline transition-colors duration-180 hover:bg-[#30372c]"
              href="/bounties"
            >
              {t("nav.bounties")} <ArrowRight size={16} />
            </Link>
            <Link
              className="inline-flex min-h-11.5 items-center justify-center gap-2 rounded-md border border-[#cfd5c9] bg-white px-4.5 text-xs font-medium text-[#171a15] no-underline transition-colors duration-180 hover:border-[#171a15] hover:bg-[#f7f8f5]"
              href={loggedIn ? "/workspaces/new" : "/register"}
            >
              {loggedIn ? "Create workspace" : t("home.createAccount")}
            </Link>
            <Link
              className="inline-flex min-h-11.5 items-center justify-center gap-1.5 px-2 text-xs text-[#262a22] no-underline hover:text-[#508f38]"
              href="/about"
            >
              {t("home.learnMore")} <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="mt-5.75 flex items-center gap-2 text-[11px] text-[#777c73]">
            <ShieldCheck size={15} className="text-[#75ba59]" />
            <span>{t("home.devnetTrust")}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-l border-line pl-8 text-[13px] leading-[1.7] text-[#63685f] max-[840px]:border-l-0 max-[840px]:border-t max-[840px]:pl-0 max-[840px]:pt-6 max-[840px]:text-[12px]">
          <p className="m-0">{t("home.workDefined")}</p>
          <p className="m-0">{t("home.fundsEscrowed")}</p>
          <p className="m-0">{t("home.communityReviewed")}</p>
        </div>
      </section>

      {/* Protocol Guarantees Strip */}
      <section
        aria-label={t("bounties.proofAria")}
        className="grid grid-cols-1 divide-y divide-line border-b border-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="py-6 lg:pr-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b7066]">
            Custody model
          </span>
          <strong className="mt-1.5 block text-xl font-semibold tracking-[-0.03em] text-[#171a15]">
            0 Admin Master Keys
          </strong>
          <p className="m-0 mt-1 text-xs leading-relaxed text-[#63685f]">
            Funds live in isolated bounty PDAs governed strictly by workspace
            rules.
          </p>
        </div>

        <div className="py-6 lg:px-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b7066]">
            Dispute resolution
          </span>
          <strong className="mt-1.5 block text-xl font-semibold tracking-[-0.03em] text-[#171a15]">
            2-of-3 Bonded Panel
          </strong>
          <p className="m-0 mt-1 text-xs leading-relaxed text-[#63685f]">
            Economic challenge and defense bonds deter frivolous disputes on
            Devnet.
          </p>
        </div>

        <div className="py-6 lg:px-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b7066]">
            Live Devnet activity
          </span>
          <strong className="mt-1.5 block text-xl font-semibold tracking-[-0.03em] text-[#171a15]">
            {stats
              ? `${stats.openCount} open · ${stats.completedCount} settled`
              : "15 On-Chain Instructions"}
          </strong>
          <p className="m-0 mt-1 text-xs leading-relaxed text-[#63685f]">
            {stats
              ? `${stats.totalSolLocked.toLocaleString("en-US", { maximumFractionDigits: 3 })} SOL currently tracked across workspaces.`
              : "Verified by 70+ LiteSVM integration tests and real-time event indexing."}
          </p>
        </div>

        <div className="py-6 lg:pl-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b7066]">
            Identity &amp; proof
          </span>
          <strong className="mt-1.5 block text-xl font-semibold tracking-[-0.03em] text-[#171a15]">
            Portable Reputation
          </strong>
          <p className="m-0 mt-1 text-xs leading-relaxed text-[#63685f]">
            Every payout, review, and arbitration builds verifiable wallet
            history.
          </p>
        </div>
      </section>

      {/* Deterministic Lifecycle */}
      <section className="border-b border-line py-14 sm:py-16">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[#3f6f2a]">
              How it works
            </span>
            <h2 className="m-0 mt-2 text-[clamp(1.75rem,3.5vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.04em] text-[#171a15]">
              Deterministic escrow from commit to payout
            </h2>
          </div>
          <Link
            href="/bounties"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171a15] no-underline hover:text-[#3f6f2a]"
          >
            Browse live tasks <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {LIFECYCLE_STEPS.map(({ step, icon: Icon, title, description }) => (
            <article
              key={step}
              className="flex flex-col justify-between border border-[#e6e9e3] bg-white p-5 transition-colors hover:border-[#cfd5c9]"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-md bg-[#eaf3e4] text-[#3f7a2a]">
                    <Icon size={17} />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#8a8e85]">
                    {step}
                  </span>
                </div>
                <h3 className="m-0 text-[15px] font-semibold text-[#171a15]">
                  {title}
                </h3>
                <p className="m-0 mt-2 text-xs leading-6 text-[#63685f]">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Architecture & Security */}
      <section className="border-b border-line py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between border border-[#e6e9e3] bg-white p-6 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8e9] px-2.5 py-0.5 text-[11px] font-medium text-[#3f6f2a]">
                <Gavel size={13} /> Game-theoretic safety
              </span>
              <h3 className="m-0 mt-4 text-xl font-semibold tracking-[-0.03em] text-[#171a15]">
                Optimistic approvals backed by bonded arbitration
              </h3>
              <p className="m-0 mt-2.5 text-[13px] leading-6 text-[#63685f]">
                Unlike simple escrow contracts where a sponsor can arbitrarily
                withhold funds or a compromised server can drain rewards,
                KredoWork enforces symmetric accountability on-chain.
              </p>
              <ul className="mb-0 mt-5 flex list-none flex-col gap-2.5 p-0 text-xs text-[#2c3327]">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#548f3c]"
                  />
                  <span>
                    Challenge unfair rejections or rubber-stamped pre-approvals
                    before funds leave escrow.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#548f3c]"
                  />
                  <span>
                    Three independent arbiters vote on-chain with 2-of-3
                    majority settlement and automatic bond slashing.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#548f3c]"
                  />
                  <span>
                    Permissionless finalization guarantees contributors can
                    claim payouts without waiting on sponsor intervention.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col justify-between border border-[#e6e9e3] bg-[#fafbf9] p-6 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5dacf] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#242820]">
                <Scale size={13} /> Verifiable infrastructure
              </span>
              <h3 className="m-0 mt-4 text-xl font-semibold tracking-[-0.03em] text-[#171a15]">
                Built natively on Solana &amp; Anchor
              </h3>
              <p className="m-0 mt-2.5 text-[13px] leading-6 text-[#63685f]">
                Inspect the live Anchor program on Devnet, connect with any
                Wallet Standard provider, and build portable developer
                reputation across open-source workspaces.
              </p>

              <div className="mt-5 border border-line bg-white p-3.5">
                <span className="block text-[11px] text-[#6b7066]">
                  Devnet Program ID
                </span>
                <code className="mt-1 block break-all font-mono text-xs text-[#171a15]">
                  {PROGRAM_ID}
                </code>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`https://explorer.solana.com/address/${PROGRAM_ID}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10.5 items-center gap-2 rounded-md border border-[#171a15] bg-white px-4 text-xs font-medium text-[#171a15] no-underline transition-colors hover:bg-[#f1f3ee]"
              >
                Solana Explorer <ExternalLink size={14} />
              </a>
              <Link
                href="/register"
                className="inline-flex min-h-10.5 items-center gap-2 rounded-md bg-lime px-4 text-xs font-semibold text-[#171a15] no-underline transition hover:brightness-95"
              >
                Connect wallet to start <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto flex items-center justify-between gap-5 py-5 text-[11px] text-[#777c73] max-[760px]:flex-wrap max-[760px]:gap-3 max-[460px]:items-start max-[460px]:gap-3.5">
        <Brand compact variant="footer" />
        <nav
          className="ml-auto flex items-center gap-[clamp(16px,3vw,28px)] max-[460px]:ml-6.75 max-[460px]:w-full max-[460px]:gap-5 [&_a]:text-[11px] [&_a]:text-[#71766e] [&_a]:no-underline [&_a:hover]:text-[#171a15]"
          aria-label={t("common.footerNavAria")}
        >
          <Link href="/about">{t("nav.about")}</Link>
          <Link href="/bounties">{t("nav.bounties")}</Link>
          <Link href="/workspaces/new">Workspaces</Link>
        </nav>
      </footer>
    </main>
  );
}
