"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  CircleCheck,
  CircleDot,
  CircleX,
  Clock3,
  Coins,
  Copy,
  ExternalLink,
  FileText,
  FileUp,
  HandCoins,
  Layers,
  LoaderCircle,
  Scale,
  Send,
  ShieldCheck,
  Undo2,
  UserCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { address } from "@solana/kit";
import Brand from "@/components/brand";
import type { Bounty, BountyStatus } from "@/lib/bounties";
import { KredoworkClient, deriveReputationProfilePda } from "@/lib/anchor/client";
import {
  connectBrowserWallet,
  devnetRpc,
  signAndSendDevnetInstruction,
  toPayerAddress,
  type WalletAccountPair,
} from "@/lib/solana/wallet-tx";

export type BountyChainRecord = {
  id: string;
  bounty_pda: string;
  workspace_pda: string;
  creator_pubkey: string;
  contributor_pubkey: string | null;
  delivery_hash: string | null;
  delivery_payload: { url?: string; evidence?: string } | null;
  spec_payload: { criteria?: string; description?: string; title?: string } | null;
  status: string;
  global_deadline_ts: number | string | null;
};

const stages: BountyStatus[] = [
  "OPEN",
  "CLAIMED",
  "SUBMITTED",
  "PRE_APPROVED",
  "COMPLETED",
];
const stageLabels: Record<BountyStatus, string> = {
  OPEN: "Open",
  CLAIMED: "Claimed",
  SUBMITTED: "Submitted",
  PRE_APPROVED: "Pre-approved",
  COMPLETED: "Completed",
  EXPIRED: "Expired",
  DISPUTED: "Disputed",
  REJECTED: "Rejected",
};
const stageIcons: Partial<Record<BountyStatus, LucideIcon>> = {
  OPEN: CircleDot,
  CLAIMED: UserCheck,
  SUBMITTED: FileUp,
  PRE_APPROVED: ShieldCheck,
  COMPLETED: CircleCheck,
};
type ActiveRole = "contributor" | "reviewer" | "public" | "sponsor";

const statusDotColors: Record<BountyStatus, string> = {
  OPEN: "bg-[#71bb53]",
  CLAIMED: "bg-[#d9ac4d]",
  SUBMITTED: "bg-[#7398cb]",
  PRE_APPROVED: "bg-[#9a78c9]",
  COMPLETED: "bg-[#69aa68]",
  EXPIRED: "bg-[#aaa]",
  DISPUTED: "bg-[#d77462]",
  REJECTED: "bg-[#a24132]",
};
const statusPill: Record<BountyStatus, string> = {
  OPEN: "bg-[#eef8e9] text-[#3f6f2a]",
  CLAIMED: "bg-[#fbf3e0] text-[#8a6218]",
  SUBMITTED: "bg-[#e9f0f9] text-[#3d628f]",
  PRE_APPROVED: "bg-[#f1ebf8] text-[#6c4a9a]",
  COMPLETED: "bg-[#e8f3e8] text-[#3b7339]",
  EXPIRED: "bg-[#f1f1ef] text-[#6b7066]",
  DISPUTED: "bg-[#fbece9] text-[#a24132]",
  REJECTED: "bg-[#f8e3df] text-[#8c2f22]",
};

const BTN =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 sm:w-auto";
const BTN_PRIMARY = `${BTN} border-0 bg-[#171a15] font-medium text-white hover:bg-[#30372c] focus-visible:outline-[#171a15]`;
const BTN_ACCENT = `${BTN} border-0 bg-lime font-semibold text-[#171a15] hover:brightness-95 focus-visible:outline-[#171a15]`;
const BTN_DANGER = `${BTN} border border-[#d9a69c] bg-white font-medium text-[#a24132] hover:bg-[#fdf3f1] focus-visible:outline-[#a24132]`;

const CARD = "border border-[#e6e9e3] bg-white p-4 sm:p-6";
const INPUT =
  "w-full rounded-md border border-[#cfd5c9] bg-white px-3 text-base text-[#171a15] placeholder:text-[#9aa095] focus:border-[#171a15] focus:outline-none focus:ring-2 focus:ring-lime/40 sm:text-sm";

const CONNECTOR =
  "after:absolute after:content-[''] after:left-4.5 after:top-11 after:bottom-2 after:w-px " +
  "md:after:left-12 md:after:right-2 md:after:top-4.5 md:after:bottom-auto md:after:h-px md:after:w-auto";

async function computeDeliveryDigest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const raw = new Uint8Array(digest);
  const hex = Array.from(raw, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
  return { raw, hex };
}

function initialSeconds(bounty: Bounty, chainRecord?: BountyChainRecord | null) {
  if (
    bounty.status === "EXPIRED" ||
    bounty.status === "COMPLETED" ||
    bounty.status === "REJECTED"
  ) {
    return 0;
  }
  if (chainRecord?.global_deadline_ts) {
    const targetSec = Number(chainRecord.global_deadline_ts);
    const nowSec = Math.floor(Date.now() / 1000);
    return Math.max(0, targetSec - nowSec);
  }
  if (bounty.status === "PRE_APPROVED") return 90;
  const match = bounty.deadline.match(/(?:(\d+)d)?\s*(?:(\d+)h)?/);
  const days = Number(match?.[1] ?? 0);
  const hours = Number(match?.[2] ?? 0);
  return Math.max(60, (days * 24 + hours) * 3600);
}

function formatCountdown(total: number) {
  const seconds = Math.max(0, total);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  return days
    ? `${days}d ${hours}h ${minutes}m`
    : `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${remaining.toString().padStart(2, "0")}`;
}

function StatusBadge({ status }: { status: BountyStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusPill[status]}`}
    >
      <i
        aria-hidden="true"
        className={`size-1.5 rounded-full ${statusDotColors[status]}`}
      />
      {stageLabels[status]}
    </span>
  );
}

export function BountyDetail({
  bounty,
  chainRecord,
}: {
  bounty: Bounty;
  chainRecord?: BountyChainRecord | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<BountyStatus>(bounty.status);
  const [role, setRole] = useState<ActiveRole>("contributor");
  const [secondsLeft, setSecondsLeft] = useState(() =>
    initialSeconds(bounty, chainRecord),
  );
  const [windowEndedOnChain, setWindowEndedOnChain] = useState(
    bounty.status === "PRE_APPROVED",
  );
  const [workUrl, setWorkUrl] = useState(chainRecord?.delivery_payload?.url ?? "");
  const [evidence, setEvidence] = useState(
    chainRecord?.delivery_payload?.evidence ?? "",
  );
  const [deliveryHash, setDeliveryHash] = useState(
    chainRecord?.delivery_hash ?? "",
  );
  const [feedback, setFeedback] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [hashCopied, setHashCopied] = useState(false);

  const [walletPair, setWalletPair] = useState<WalletAccountPair | null>(null);
  const [workspaceReviewers, setWorkspaceReviewers] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(
      () => setSecondsLeft((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  // Sincronizar estado y reviewers reales desde Solana Devnet al cargar
  useEffect(() => {
    if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) return;
    let active = true;
    const client = new KredoworkClient(devnetRpc);

    Promise.all([
      client.fetchBounty(address(chainRecord.bounty_pda)),
      client.fetchWorkspace(address(chainRecord.workspace_pda)),
    ])
      .then(([onChainBounty, onChainWorkspace]) => {
        if (!active) return;
        if (onChainWorkspace) {
          setWorkspaceReviewers(onChainWorkspace.reviewers.map(String));
        }
        if (onChainBounty?.windowEndsAtTs) {
          const nowSec = Math.floor(Date.now() / 1000);
          const remaining = Math.max(
            0,
            Number(onChainBounty.windowEndsAtTs) - nowSec,
          );
          if (onChainBounty.status === "PreApproved") {
            setSecondsLeft(remaining);
            setWindowEndedOnChain(remaining === 0);
          }
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [chainRecord]);

  async function ensureWallet(): Promise<WalletAccountPair> {
    if (walletPair) return walletPair;
    const pair = await connectBrowserWallet();
    setWalletPair(pair);
    const pubkey = pair.account.address;
    if (chainRecord?.creator_pubkey === pubkey) {
      setRole("sponsor");
    } else if (workspaceReviewers.includes(pubkey)) {
      setRole("reviewer");
    }
    return pair;
  }

  async function patchMetadata(payload: Record<string, unknown>) {
    if (!chainRecord?.bounty_pda) return;
    const res = await fetch(
      `/api/bounties/${encodeURIComponent(chainRecord.bounty_pda)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(
        data.error || "On-chain transaction succeeded, but metadata sync failed.",
      );
    }
  }

  const submitWork = async (event: React.ChangeEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const pair = await ensureWallet();
      const contributor = toPayerAddress(pair);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(
        address(chainRecord.bounty_pda),
      );
      if (!onChainBounty) {
        throw new Error("Bounty account was not found on Solana Devnet.");
      }

      const deliveryPayload = {
        bountyId: chainRecord.bounty_pda,
        url: workUrl.trim(),
        evidence: evidence.trim(),
      };
      const { raw: deliveryBytes, hex: deliveryHex } =
        await computeDeliveryDigest(JSON.stringify(deliveryPayload));

      const ix = await client.buildSubmitWorkIx({
        contributor,
        workspace: address(chainRecord.workspace_pda),
        bountyId: onChainBounty.bountyId,
        deliveryHash: deliveryBytes,
      });

      const sig = await signAndSendDevnetInstruction(pair, ix);

      await patchMetadata({
        delivery_hash: deliveryHex,
        delivery_payload: deliveryPayload,
        status: "SUBMITTED",
      });

      setDeliveryHash(deliveryHex);
      setStatus("SUBMITTED");
      setFeedback(`Work submitted on Devnet (${sig.slice(0, 8)}…).`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to submit work.",
      );
    } finally {
      setBusy(false);
    }
  };

  async function handleReview(decision: "approve" | "reject") {
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const pair = await ensureWallet();
      const reviewer = toPayerAddress(pair);
      const wsAddress = address(chainRecord.workspace_pda);
      const bountyAddress = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(bountyAddress);
      if (!onChainBounty) {
        throw new Error("Bounty account not found on Devnet.");
      }

      if (decision === "approve") {
        const ix = await client.buildApproveWorkIx({
          reviewer,
          workspace: wsAddress,
          bountyId: onChainBounty.bountyId,
        });
        const sig = await signAndSendDevnetInstruction(pair, ix);

        const updatedBounty = await client.fetchBounty(bountyAddress);
        const nextStatus: BountyStatus =
          updatedBounty?.status === "PreApproved" ? "PRE_APPROVED" : "SUBMITTED";

        await patchMetadata({ status: nextStatus });
        setStatus(nextStatus);

        if (updatedBounty?.windowEndsAtTs) {
          const remaining = Math.max(
            0,
            Number(updatedBounty.windowEndsAtTs) - Math.floor(Date.now() / 1000),
          );
          setSecondsLeft(remaining);
          setWindowEndedOnChain(remaining === 0);
        }

        setFeedback(
          nextStatus === "PRE_APPROVED"
            ? `Quorum reached — bounty pre-approved (${sig.slice(0, 8)}…).`
            : `Approval vote recorded on-chain (${sig.slice(0, 8)}…).`,
        );
      } else {
        let contributorRep: ReturnType<typeof address> | null = null;
        if (onChainBounty.claimant) {
          const [repPda] = await deriveReputationProfilePda(
            onChainBounty.claimant,
          );
          const repAccount = await client.fetchReputationProfile(repPda);
          if (repAccount) contributorRep = repPda;
        }

        const ix = await client.buildRejectWorkIx({
          reviewer,
          workspace: wsAddress,
          bountyId: onChainBounty.bountyId,
          contributorReputation: contributorRep,
        });
        const sig = await signAndSendDevnetInstruction(pair, ix);

        await patchMetadata({ status: "REJECTED" });
        setStatus("REJECTED");
        setSecondsLeft(0);
        setFeedback(`Delivery rejected on Devnet (${sig.slice(0, 8)}…).`);
      }

      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Review transaction failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleFinalizePayout() {
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const pair = await ensureWallet();
      const caller = toPayerAddress(pair);
      const wsAddress = address(chainRecord.workspace_pda);
      const bountyAddress = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const [onChainBounty, onChainWorkspace] = await Promise.all([
        client.fetchBounty(bountyAddress),
        client.fetchWorkspace(wsAddress),
      ]);
      if (!onChainBounty || !onChainWorkspace) {
        throw new Error("Could not load bounty or workspace from Devnet.");
      }
      if (!onChainBounty.claimant) {
        throw new Error("No contributor claimant recorded on-chain.");
      }

      const [repPda] = await deriveReputationProfilePda(onChainBounty.claimant);
      const repAccount = await client.fetchReputationProfile(repPda);

      const ix = await client.buildFinalizePayoutIx({
        caller,
        workspace: wsAddress,
        contributor: onChainBounty.claimant,
        feeRecipient: onChainWorkspace.authority,
        bountyId: onChainBounty.bountyId,
        contributorReputation: repAccount ? repPda : null,
      });

      const sig = await signAndSendDevnetInstruction(pair, ix);
      await patchMetadata({ status: "COMPLETED" });
      setStatus("COMPLETED");
      setSecondsLeft(0);
      setFeedback(`Escrow released to contributor (${sig.slice(0, 8)}…).`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to finalize payout.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelOrReclaim(mode: "cancel" | "reclaim") {
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const pair = await ensureWallet();
      const caller = toPayerAddress(pair);
      const wsAddress = address(chainRecord.workspace_pda);
      const bountyAddress = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(bountyAddress);
      if (!onChainBounty) {
        throw new Error("Bounty not found on Devnet.");
      }

      const ix =
        mode === "cancel"
          ? await client.buildCancelBountyIx({
              sponsor: caller,
              workspace: wsAddress,
              bountyId: onChainBounty.bountyId,
            })
          : await client.buildReclaimExpiredIx({
              caller,
              sponsor: onChainBounty.sponsor,
              workspace: wsAddress,
              bountyId: onChainBounty.bountyId,
            });

      const sig = await signAndSendDevnetInstruction(pair, ix);
      const nextStatus: BountyStatus =
        mode === "cancel" ? "EXPIRED" : "EXPIRED";
      await patchMetadata({
        status: mode === "cancel" ? "CANCELLED" : "EXPIRED",
      });
      setStatus(nextStatus);
      setSecondsLeft(0);
      setFeedback(`Escrow refunded to sponsor (${sig.slice(0, 8)}…).`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Refund transaction failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  const activeStage = stages.indexOf(status);
  const usd = (Number(bounty.amount.replace(/,/g, "")) * 142.35).toLocaleString(
    "en-US",
    { maximumFractionDigits: 0 },
  );

  async function copySpecHash() {
    try {
      await navigator.clipboard.writeText(bounty.hash);
      setHashCopied(true);
      window.setTimeout(() => setHashCopied(false), 1600);
    } catch {
      setHashCopied(false);
    }
  }

  const facts: {
    icon: LucideIcon;
    label: string;
    value: string;
    hint?: string;
    strong?: boolean;
  }[] = [
    {
      icon: Coins,
      label: "Reward in escrow",
      value: `${bounty.amount} SOL`,
      hint: `≈ $${usd} USD`,
      strong: true,
    },
    { icon: Clock3, label: "Time left", value: bounty.deadline },
    { icon: ShieldCheck, label: "Approval", value: bounty.approval },
    { icon: Layers, label: "Space", value: bounty.category },
  ];

  const criteriaLines = chainRecord?.spec_payload?.criteria
    ? chainRecord.spec_payload.criteria
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-360 flex-col px-4 sm:px-6 md:px-8 lg:px-[6.25%]">
      {/* Header */}
      <header className="flex h-16 items-center gap-6 border-b border-line lg:h-19.5 lg:gap-14">
        <Brand />
        <nav
          className="hidden items-center gap-6 md:flex lg:gap-8"
          aria-label="Main navigation"
        >
          <Link
            href="/bounties"
            className="text-sm text-[#5f645b] no-underline transition-colors hover:text-[#161812]"
          >
            Explore
          </Link>
          <Link
            href="/workspaces/new"
            className="text-sm text-[#5f645b] no-underline transition-colors hover:text-[#161812]"
          >
            Create a workspace
          </Link>
        </nav>
        <button
          type="button"
          onClick={() => void ensureWallet().catch((e) => setErrorMessage(e instanceof Error ? e.message : "Wallet error"))}
          className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-[#cfd5c9] bg-white px-3.5 text-xs font-medium text-[#171a15] transition-colors hover:border-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
        >
          <Wallet size={16} aria-hidden="true" />
          <span>
            {walletPair
              ? `${walletPair.account.address.slice(0, 4)}…${walletPair.account.address.slice(-4)}`
              : "Connect wallet"}
          </span>
        </button>
      </header>

      <div className="mx-auto w-full max-w-260 flex-1 py-6 sm:py-10">
        <Link
          href="/bounties"
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded px-1 text-xs text-[#5f645b] no-underline transition-colors hover:text-[#171a15] focus-visible:outline-2 focus-visible:outline-lime"
        >
          <ArrowLeft size={16} aria-hidden="true" /> All bounties
        </Link>

        {/* Título */}
        <div className="pb-6 pt-3 sm:pt-5">
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <StatusBadge status={status} />
            <span className="font-mono text-xs text-[#6b7066]">
              {chainRecord?.bounty_pda ?? bounty.id}
            </span>
          </div>
          <h1 className="m-0 max-w-170 text-[clamp(1.75rem,5vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.045em] text-[#171a15]">
            {bounty.title}
          </h1>
          <p className="mb-0 mt-3 max-w-155 text-sm leading-7 text-[#5f645b] sm:text-[15px]">
            {bounty.description}
          </p>
          {criteriaLines.length > 0 && (
            <ul className="mb-0 mt-4 flex max-w-155 list-disc flex-col gap-1.5 pl-5 text-[13px] text-[#3d4439]">
              {criteriaLines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Datos clave */}
        <dl className="m-0 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0 lg:grid-cols-4 lg:gap-x-0 lg:divide-x">
          {facts.map(({ icon: Icon, label, value, hint, strong }) => (
            <div
              key={label}
              className="flex items-start gap-3 py-4 lg:px-5 lg:first:pl-0"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-md bg-[#eaf3e4] text-[#3f7a2a]"
              >
                <Icon size={17} />
              </span>
              <div className="min-w-0">
                <dt className="text-xs text-[#6b7066]">{label}</dt>
                <dd
                  className={`m-0 mt-0.5 wrap-break-word text-[#171a15] ${
                    strong
                      ? "text-lg font-semibold tracking-[-0.02em]"
                      : "text-sm font-medium"
                  }`}
                >
                  {value}
                </dd>
                {hint && <dd className="m-0 text-xs text-[#6b7066]">{hint}</dd>}
              </div>
            </div>
          ))}
        </dl>

        {/* Progreso */}
        <section
          className={`${CARD} my-6 sm:my-7`}
          aria-labelledby="status-title"
        >
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs text-[#6b7066]">Bounty progress</span>
              <h2
                id="status-title"
                className="m-0 mt-1 text-lg font-semibold text-[#171a15]"
              >
                Status and timeline
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-2.5 py-1 text-xs text-[#555a52]">
              <i
                aria-hidden="true"
                className="size-1.75 rounded-full bg-lime"
              />
              Solana Devnet
            </span>
          </div>

          <ol className="m-0 grid list-none grid-cols-1 p-0 md:grid-cols-5">
            {stages.map((step, index) => {
              const isComplete = index < activeStage;
              const isCurrent = index === activeStage;
              const isLast = index === stages.length - 1;
              const Icon = stageIcons[step] ?? CircleDot;
              return (
                <li
                  key={step}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`relative grid grid-cols-[36px_minmax(0,1fr)] items-start gap-x-3 pb-6 last:pb-0 md:flex md:flex-col md:gap-0 md:pb-0 md:pr-3 ${
                    isLast
                      ? ""
                      : `${CONNECTOR} ${isComplete ? "after:bg-lime" : "after:bg-[#d3dacd]"}`
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-9 shrink-0 place-items-center rounded-full border ${
                      isComplete
                        ? "border-lime bg-lime text-[#171a15]"
                        : isCurrent
                          ? "border-lime bg-[#eef8e9] text-[#3f6f2a] ring-4 ring-lime/20"
                          : "border-[#d5d8d2] bg-white text-[#9aa095]"
                    }`}
                  >
                    {isComplete ? <Check size={17} /> : <Icon size={16} />}
                  </span>
                  <span
                    className={`pt-2 text-[13px] md:pt-3 ${
                      isCurrent
                        ? "font-semibold text-[#171a15]"
                        : isComplete
                          ? "text-[#3f6f2a]"
                          : "text-[#6b7066]"
                    }`}
                  >
                    {stageLabels[step]}
                  </span>
                </li>
              );
            })}
          </ol>

          {(status === "OPEN" ||
            status === "CLAIMED" ||
            status === "SUBMITTED" ||
            status === "PRE_APPROVED") && (
            <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-line pt-4 text-[13px] text-[#555a52]">
              <Clock3 size={16} aria-hidden="true" className="text-[#3f7a2a]" />
              <span>
                {status === "PRE_APPROVED"
                  ? "Optimistic challenge window"
                  : status === "OPEN"
                    ? "Time to submit"
                    : status === "CLAIMED"
                      ? "Time to submit"
                      : "Review window"}
              </span>
              <strong className="font-mono text-[#171a15]" aria-live="polite">
                {formatCountdown(secondsLeft)}
              </strong>
              <span className="text-[#6b7066]">remaining</span>
            </div>
          )}

          {(status === "REJECTED" ||
            status === "DISPUTED" ||
            status === "EXPIRED") && (
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4 text-[13px] text-[#555a52]">
              <StatusBadge status={status} />
              <span>
                {status === "EXPIRED"
                  ? "This bounty is expired or cancelled."
                  : status === "REJECTED"
                    ? "The reviewer declined this delivery."
                    : "A resolution is in progress."}
              </span>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            {/* Acciones */}
            <section className={CARD} aria-labelledby="action-title">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="text-xs text-[#6b7066]">On-chain action</span>
                  <h2
                    id="action-title"
                    className="m-0 mt-1 text-lg font-semibold text-[#171a15]"
                  >
                    Bounty actions
                  </h2>
                </div>
                <label className="flex flex-col gap-1.5 text-xs text-[#6b7066] sm:items-end">
                  Acting as
                  <select
                    className="h-11 w-full rounded-md border border-[#cfd5c9] bg-white px-3 text-base text-[#171a15] focus:border-[#171a15] focus:outline-none focus:ring-2 focus:ring-lime/40 sm:w-auto sm:text-sm"
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value as ActiveRole)
                    }
                  >
                    <option value="contributor">Contributor</option>
                    <option value="reviewer">Authorized reviewer</option>
                    <option value="public">Any wallet</option>
                    <option value="sponsor">Sponsor</option>
                  </select>
                </label>
              </div>

              {(status === "OPEN" || status === "REJECTED") &&
                role === "contributor" && (
                  <form
                    className="flex flex-col items-stretch gap-4 sm:items-start"
                    onSubmit={submitWork}
                  >
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                        Submit your work
                      </h3>
                      <p className="m-0 mt-1 text-[13px] leading-6 text-[#5f645b]">
                        Share a public link and a short note. Your delivery hash
                        will be signed on Solana Devnet.
                      </p>
                    </div>
                    <label className="flex w-full flex-col gap-1.5 text-xs font-medium text-[#3d4439]">
                      Work link
                      <input
                        className={`${INPUT} h-11`}
                        required
                        type="url"
                        value={workUrl}
                        onChange={(event) => setWorkUrl(event.target.value)}
                        placeholder="https://github.com/..."
                      />
                    </label>
                    <label className="flex w-full flex-col gap-1.5 text-xs font-medium text-[#3d4439]">
                      Evidence or notes
                      <textarea
                        className={`${INPUT} resize-y py-2.5`}
                        required
                        rows={4}
                        value={evidence}
                        onChange={(event) => setEvidence(event.target.value)}
                        placeholder="Summarize the changes and how to verify them"
                      />
                    </label>
                    <button className={BTN_PRIMARY} type="submit" disabled={busy}>
                      {busy ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Send size={16} aria-hidden="true" />
                      )}
                      {busy ? "Signing on Devnet..." : "Sign & submit work"}
                    </button>
                  </form>
                )}

              {status === "OPEN" && role === "sponsor" && (
                <div className="flex flex-col items-stretch gap-3 sm:items-start">
                  <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                    Cancel open bounty
                  </h3>
                  <p className="m-0 text-[13px] leading-6 text-[#5f645b]">
                    Since no work has been submitted yet, you can cancel this
                    bounty and recover the escrowed SOL.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    className={BTN_DANGER}
                    onClick={() => void handleCancelOrReclaim("cancel")}
                  >
                    {busy ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Undo2 size={16} aria-hidden="true" />
                    )}
                    Cancel bounty & reclaim SOL
                  </button>
                </div>
              )}

              {status === "SUBMITTED" && role === "reviewer" && (
                <div className="flex flex-col items-stretch gap-3 sm:items-start">
                  <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                    Review the delivery
                  </h3>
                  <p className="m-0 text-[13px] leading-6 text-[#5f645b]">
                    Verify the submitted work before signing. Reaching quorum
                    opens the optimistic review window.
                  </p>
                  {workUrl && (
                    <a
                      href={workUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2f5d1c] underline"
                    >
                      Open submitted work URL <ExternalLink size={13} />
                    </a>
                  )}
                  {evidence && (
                    <p className="m-0 w-full border border-line bg-soft p-3 text-xs text-[#3d4439]">
                      {evidence}
                    </p>
                  )}
                  {deliveryHash && (
                    <div className="flex w-full flex-col gap-1 border border-line bg-soft p-3">
                      <span className="text-xs text-[#6b7066]">
                        Delivery hash
                      </span>
                      <code className="break-all font-mono text-xs text-[#171a15]">
                        {deliveryHash}
                      </code>
                    </div>
                  )}
                  <div className="flex w-full flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={busy}
                      className={BTN_PRIMARY}
                      onClick={() => void handleReview("approve")}
                    >
                      {busy ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Check size={16} aria-hidden="true" />
                      )}
                      Approve delivery
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className={BTN_DANGER}
                      onClick={() => void handleReview("reject")}
                    >
                      <CircleX size={16} aria-hidden="true" />
                      Reject delivery
                    </button>
                  </div>
                </div>
              )}

              {status === "PRE_APPROVED" &&
                (secondsLeft === 0 || windowEndedOnChain) && (
                  <div className="flex flex-col items-stretch gap-3 sm:items-start">
                    <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                      Review window complete
                    </h3>
                    <p className="m-0 text-[13px] leading-6 text-[#5f645b]">
                      Anyone can finalize the bounty on Devnet and release the
                      escrowed reward to the contributor.
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      className={BTN_ACCENT}
                      onClick={() => void handleFinalizePayout()}
                    >
                      {busy ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <HandCoins size={16} aria-hidden="true" />
                      )}
                      Finalize and release payment
                    </button>
                  </div>
                )}

              {status === "EXPIRED" && role === "sponsor" && (
                <div className="flex flex-col items-stretch gap-3 sm:items-start">
                  <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                    Reclaim expired escrow
                  </h3>
                  <p className="m-0 text-[13px] leading-6 text-[#5f645b]">
                    Reclaim the locked funds after the bounty deadline has
                    passed.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    className={BTN_PRIMARY}
                    onClick={() => void handleCancelOrReclaim("reclaim")}
                  >
                    <Undo2 size={16} aria-hidden="true" />
                    Reclaim expired funds
                  </button>
                </div>
              )}

              {status === "COMPLETED" && (
                <div className="flex items-center gap-3 border border-[#cfe3c5] bg-[#f0f5ec] p-4">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-lime text-[#171a15]"
                  >
                    <Check size={18} />
                  </span>
                  <div>
                    <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                      Bounty completed
                    </h3>
                    <p className="m-0 mt-0.5 text-xs text-[#3f6f2a]">
                      Escrow has been settled on Solana Devnet.
                    </p>
                  </div>
                </div>
              )}

              {!(
                ((status === "OPEN" || status === "REJECTED") &&
                  role === "contributor") ||
                (status === "OPEN" && role === "sponsor") ||
                (status === "SUBMITTED" && role === "reviewer") ||
                (status === "PRE_APPROVED" &&
                  (secondsLeft === 0 || windowEndedOnChain)) ||
                (status === "EXPIRED" && role === "sponsor") ||
                status === "COMPLETED"
              ) && (
                <div className="flex flex-col items-start gap-1.5 border border-line bg-soft p-4 text-xs text-[#6b7066]">
                  <ShieldCheck
                    size={20}
                    aria-hidden="true"
                    className="text-[#3f7a2a]"
                  />
                  <p className="m-0 text-[13px] font-medium text-[#171a15]">
                    No action is available for this role and status.
                  </p>
                  <span>
                    Switch roles above or wait for the current stage window to
                    complete.
                  </span>
                </div>
              )}

              {feedback && (
                <p
                  role="status"
                  className="mb-0 mt-4 border border-[#cfe3c5] bg-[#f0f5ec] p-3 text-xs leading-normal text-[#3f6f2a]"
                >
                  {feedback}
                </p>
              )}

              {errorMessage && (
                <p
                  role="alert"
                  className="mb-0 mt-4 border border-[#e3b9b2] bg-[#fbece9] p-3 text-xs leading-normal text-[#a24132]"
                >
                  {errorMessage}
                </p>
              )}
            </section>

            {/* Disputas (pendiente de conectar en el siguiente paso) */}
            {((status === "PRE_APPROVED" && secondsLeft > 0) ||
              status === "REJECTED") && (
              <section
                className={`${CARD} flex flex-col gap-4`}
                aria-labelledby="dispute-title"
              >
                <div
                  aria-hidden="true"
                  className="grid size-9 place-items-center rounded-md bg-[#eaf3e4] text-[#3f7a2a]"
                >
                  <Scale size={17} />
                </div>
                <div>
                  <span className="text-xs text-[#6b7066]">
                    Resolution area
                  </span>
                  <h2
                    id="dispute-title"
                    className="m-0 mt-1 text-lg font-semibold text-[#171a15]"
                  >
                    Disputes
                  </h2>
                  <p className="mb-3 mt-2 text-[13px] leading-6 text-[#5f645b]">
                    {status === "REJECTED"
                      ? "A dispute can be opened after a rejected delivery."
                      : "The optimistic review window is still active."}
                  </p>
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-line bg-soft px-4 text-xs text-[#6b7066] sm:w-auto"
                  >
                    Open a dispute
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium">
                      Next step
                    </span>
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Especificación */}
          <aside className={CARD}>
            <h2 className="m-0 mb-4 flex items-center gap-2 text-base font-semibold text-[#171a15]">
              <FileText
                size={17}
                aria-hidden="true"
                className="text-[#3f7a2a]"
              />
              Specification
            </h2>
            <dl className="m-0 divide-y divide-line text-[13px]">
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="shrink-0 text-[#6b7066]">Due date</dt>
                <dd className="m-0 min-w-0 wrap-break-word text-right font-medium text-[#171a15]">
                  {bounty.posted}
                </dd>
              </div>
              <div className="flex flex-col gap-2 py-3">
                <dt className="text-[#6b7066]">Specification hash</dt>
                <dd className="m-0 flex items-start gap-2">
                  <code className="min-w-0 flex-1 break-all font-mono text-xs text-[#171a15]">
                    {bounty.hash}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copySpecHash()}
                    aria-label="Copy specification hash"
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-md border border-[#cfd5c9] bg-white text-[#41463d] transition-colors hover:border-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-lime"
                  >
                    {hashCopied ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                  </button>
                </dd>
              </div>
            </dl>
            {chainRecord?.creator_pubkey && (
              <Link
                href={`/profile/${encodeURIComponent(chainRecord.creator_pubkey)}`}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-[#2f5d1c] underline-offset-4 hover:underline"
              >
                View sponsor reputation
                <ExternalLink size={13} aria-hidden="true" />
              </Link>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
