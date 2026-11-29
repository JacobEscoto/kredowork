"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type SyntheticEvent } from "react";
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
  Gavel,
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
import { address, isAddress, type Address } from "@solana/kit";
import type { Bounty, BountyStatus } from "@/lib/bounties";
import {
  KredoworkClient,
  deriveDisputePda,
  deriveReputationProfilePda,
  type BountyAccount,
  type DisputeAccount,
} from "@/lib/anchor/client";
import {
  connectBrowserWallet,
  devnetRpc,
  signAndSendDevnetInstruction,
  toPayerAddress,
  type WalletAccountPair,
} from "@/lib/solana/wallet-tx";
import SiteHeader from "@/components/site-header";
import { useTranslation } from "@/components/language-provider";
import { CARD, INPUT, BTN_PRIMARY, BTN_DANGER } from "@/lib/ui";

export type BountyChainRecord = {
  id: string;
  bounty_pda: string;
  workspace_pda: string;
  creator_pubkey: string;
  contributor_pubkey: string | null;
  delivery_hash: string | null;
  delivery_payload: { url?: string; evidence?: string } | null;
  spec_payload: {
    criteria?: string;
    description?: string;
    title?: string;
  } | null;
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

const CONNECTOR =
  "after:absolute after:content-[''] after:left-4.5 after:top-11 after:bottom-2 after:w-px " +
  "md:after:left-12 md:after:right-2 md:after:top-4.5 md:after:bottom-auto md:after:h-px md:after:w-auto";

function mapOnChainStatus(rawStatus: string): BountyStatus | null {
  switch (rawStatus) {
    case "Open":
      return "OPEN";
    case "Claimed":
      return "CLAIMED";
    case "Submitted":
      return "SUBMITTED";
    case "PreApproved":
      return "PRE_APPROVED";
    case "Completed":
      return "COMPLETED";
    case "Disputed":
      return "DISPUTED";
    case "Rejected":
      return "REJECTED";
    case "Expired":
    case "Cancelled":
      return "EXPIRED";
    default:
      return null;
  }
}

async function computeSha256Digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const raw = new Uint8Array(digest);
  const hex = Array.from(raw, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return { raw, hex };
}

function initialSeconds(
  bounty: Bounty,
  chainRecord?: BountyChainRecord | null,
) {
  if (
    bounty.status === "EXPIRED" ||
    bounty.status === "COMPLETED" ||
    bounty.status === "REJECTED"
  ) {
    return 0;
  }
  if (bounty.status === "PRE_APPROVED") return 60;
  if (chainRecord?.global_deadline_ts) {
    const targetSec = Number(chainRecord.global_deadline_ts);
    const nowSec = Math.floor(Date.now() / 1000);
    return Math.max(0, targetSec - nowSec);
  }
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

function shortKey(pubkey: string) {
  return `${pubkey.slice(0, 4)}…${pubkey.slice(-4)}`;
}

async function pollBountyUntil(
  client: KredoworkClient,
  bountyAddr: Address,
  predicate: (acc: BountyAccount) => boolean,
  maxAttempts = 6,
  delayMs = 1100,
): Promise<BountyAccount | null> {
  let latest = await client.fetchBounty(bountyAddr);
  for (let i = 0; i < maxAttempts; i++) {
    if (latest && predicate(latest)) return latest;
    await new Promise((r) => setTimeout(r, delayMs));
    latest = await client.fetchBounty(bountyAddr);
  }
  return latest;
}

function StatusBadge({ status }: { status: BountyStatus }) {
  const { translate: t } = useTranslation();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusPill[status]}`}
    >
      <i
        aria-hidden="true"
        className={`size-1.5 rounded-full ${statusDotColors[status]}`}
      />
      {t(`bounties.status.${status}`)}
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
  const { translate: t } = useTranslation();
  const router = useRouter();
  const [status, setStatus] = useState<BountyStatus>(bounty.status);
  const [role, setRole] = useState<ActiveRole>("contributor");
  const [secondsLeft, setSecondsLeft] = useState(() =>
    initialSeconds(bounty, chainRecord),
  );
  const [windowEndedOnChain, setWindowEndedOnChain] = useState(false);
  const [workUrl, setWorkUrl] = useState(
    chainRecord?.delivery_payload?.url ?? "",
  );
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
  const [onChainClaimant, setOnChainClaimant] = useState<string | null>(
    chainRecord?.contributor_pubkey ?? null,
  );
  const [busy, setBusy] = useState(false);

  // Estado de disputas
  const [disputeAccount, setDisputeAccount] = useState<DisputeAccount | null>(
    null,
  );
  const [disputePda, setDisputePda] = useState<string>("");
  const [challengeUrl, setChallengeUrl] = useState("");
  const [challengeNotes, setChallengeNotes] = useState("");
  const [arbiter1, setArbiter1] = useState("");
  const [arbiter2, setArbiter2] = useState("");
  const [arbiter3, setArbiter3] = useState("");
  const [defenseUrl, setDefenseUrl] = useState("");
  const [defenseNotes, setDefenseNotes] = useState("");

  // Reloj en tiempo real y desbloqueo automático al vencer la ventana optimista
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) {
          setWindowEndedOnChain(true);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-detección reactiva del rol al conectar wallet o cargar reviewers
  useEffect(() => {
    const pubkey = walletPair?.account.address;
    if (!pubkey) return;
    if (workspaceReviewers.includes(pubkey)) {
      setRole("reviewer");
    } else if (chainRecord?.creator_pubkey === pubkey) {
      setRole("sponsor");
    } else if (onChainClaimant === pubkey) {
      setRole("contributor");
    }
  }, [walletPair, workspaceReviewers, chainRecord?.creator_pubkey, onChainClaimant]);

  // Sincronizar bounty, workspace y disputa activa desde Solana Devnet
  useEffect(() => {
    if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) return;
    let active = true;
    const client = new KredoworkClient(devnetRpc);
    const bountyAddr = address(chainRecord.bounty_pda);

    Promise.all([
      client.fetchBounty(bountyAddr),
      client.fetchWorkspace(address(chainRecord.workspace_pda)),
      client.fetchDisputeByBounty(bountyAddr),
    ])
      .then(async ([onChainBounty, onChainWorkspace, onChainDispute]) => {
        if (!active) return;

        if (onChainWorkspace) {
          setWorkspaceReviewers(onChainWorkspace.reviewers.map(String));
        }

        if (onChainBounty) {
          if (onChainBounty.claimant) {
            setOnChainClaimant(String(onChainBounty.claimant));
          }

          const mappedStatus = mapOnChainStatus(onChainBounty.status);
          if (mappedStatus) {
            setStatus(mappedStatus);
            // Si Supabase estaba atrasado respecto a Devnet, sincronizar silenciosamente
            if (mappedStatus !== bounty.status) {
              fetch(
                `/api/bounties/${encodeURIComponent(chainRecord.bounty_pda)}`,
                {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ status: mappedStatus }),
                },
              ).catch(() => undefined);
            }
          }

          if (onChainBounty.status === "PreApproved") {
            const nowSec = Math.floor(Date.now() / 1000);
            const remaining = Math.max(
              0,
              Number(onChainBounty.windowEndsAtTs) - nowSec,
            );
            setSecondsLeft(remaining);
            setWindowEndedOnChain(remaining === 0);
          } else if (
            onChainBounty.status === "Completed" ||
            onChainBounty.status === "Rejected" ||
            onChainBounty.status === "Expired"
          ) {
            setSecondsLeft(0);
          }
        }

        if (onChainDispute) {
          setDisputePda(String(onChainDispute.address));
          setDisputeAccount(onChainDispute.data);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [chainRecord, bounty.status]);

  async function refreshDisputeState(maxAttempts = 4) {
    if (!chainRecord?.bounty_pda) return;
    const client = new KredoworkClient(devnetRpc);
    const bountyAddr = address(chainRecord.bounty_pda);
    for (let i = 0; i < maxAttempts; i++) {
      const found = await client.fetchDisputeByBounty(bountyAddr);
      if (found) {
        setDisputePda(String(found.address));
        setDisputeAccount(found.data);
        return;
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  async function ensureWallet(): Promise<WalletAccountPair> {
    if (walletPair) return walletPair;
    const pair = await connectBrowserWallet();
    setWalletPair(pair);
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
        data.error ||
          "On-chain transaction succeeded, but metadata sync failed.",
      );
    }
  }

  async function saveDisputeMetadata(payload: {
    dispute_pda: string;
    bounty_pda: string;
    challenge_evidence_payload?: Record<string, unknown>;
    defense_evidence_payload?: Record<string, unknown>;
  }) {
    const res = await fetch("/api/disputes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(
        data.error ||
          "Dispute transaction succeeded, but metadata save failed.",
      );
    }
  }

  const submitWork = async (event: SyntheticEvent<HTMLFormElement>) => {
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
      const bountyAddr = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(bountyAddr);
      if (!onChainBounty) {
        throw new Error("Bounty account was not found on Solana Devnet.");
      }

      const deliveryPayload = {
        bountyId: chainRecord.bounty_pda,
        url: workUrl.trim(),
        evidence: evidence.trim(),
      };
      const { raw: deliveryBytes, hex: deliveryHex } =
        await computeSha256Digest(JSON.stringify(deliveryPayload));

      const ix = await client.buildSubmitWorkIx({
        contributor,
        workspace: address(chainRecord.workspace_pda),
        bountyId: onChainBounty.bountyId,
        deliveryHash: deliveryBytes,
      });

      const sig = await signAndSendDevnetInstruction(pair, ix);
      await pollBountyUntil(
        client,
        bountyAddr,
        (acc) => acc.status === "Submitted",
      );

      await patchMetadata({
        contributor_pubkey: pair.account.address,
        delivery_hash: deliveryHex,
        delivery_payload: deliveryPayload,
        status: "SUBMITTED",
      });

      setOnChainClaimant(pair.account.address);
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

        const updatedBounty = await pollBountyUntil(
          client,
          bountyAddress,
          (acc) =>
            acc.status === "PreApproved" ||
            acc.approvalsCount > onChainBounty.approvalsCount,
        );

        const nextStatus: BountyStatus =
          updatedBounty?.status === "PreApproved"
            ? "PRE_APPROVED"
            : "SUBMITTED";

        await patchMetadata({ status: nextStatus });
        setStatus(nextStatus);

        if (nextStatus === "PRE_APPROVED") {
          const nowSec = Math.floor(Date.now() / 1000);
          const remaining = updatedBounty?.windowEndsAtTs
            ? Math.max(0, Number(updatedBounty.windowEndsAtTs) - nowSec)
            : 60;
          setSecondsLeft(remaining);
          setWindowEndedOnChain(remaining === 0);
        }

        setFeedback(
          nextStatus === "PRE_APPROVED"
            ? `Quorum reached — bounty pre-approved (${sig.slice(0, 8)}…).`
            : `Approval vote recorded on-chain (${sig.slice(0, 8)}…).`,
        );
      } else {
        let contributorRep: Address | null = null;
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

        await pollBountyUntil(
          client,
          bountyAddress,
          (acc) => acc.status === "Rejected",
        );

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
      await pollBountyUntil(
        client,
        bountyAddress,
        (acc) => acc.status === "Completed",
      );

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
      await patchMetadata({
        status: mode === "cancel" ? "CANCELLED" : "EXPIRED",
      });
      setStatus("EXPIRED");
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

  // ── Handlers de Disputas ───────────────────────────────────────────────────

  async function handleOpenDispute(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const rawArbiters = [arbiter1.trim(), arbiter2.trim(), arbiter3.trim()];
      if (
        rawArbiters.some((a) => !isAddress(a)) ||
        new Set(rawArbiters).size !== 3
      ) {
        throw new Error(
          "Provide 3 unique, valid Solana addresses for the arbitration panel.",
        );
      }

      const pair = await ensureWallet();
      const challenger = toPayerAddress(pair);
      const wsAddress = address(chainRecord.workspace_pda);
      const bountyAddress = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(bountyAddress);
      if (!onChainBounty) {
        throw new Error("Bounty account not found on Devnet.");
      }

      const respondent =
        onChainBounty.status === "Rejected"
          ? onChainBounty.rejectedBy
          : onChainBounty.claimant;

      if (!respondent) {
        throw new Error(
          "Could not determine dispute respondent from on-chain bounty state.",
        );
      }

      if (String(respondent) === pair.account.address) {
        throw new Error(
          "You cannot open a dispute against your own address. Switch to a challenger wallet.",
        );
      }

      const challengePayload = {
        bounty_pda: chainRecord.bounty_pda,
        challenger: pair.account.address,
        url: challengeUrl.trim() || null,
        notes: challengeNotes.trim(),
      };
      const { raw: challengeBytes } = await computeSha256Digest(
        JSON.stringify(challengePayload),
      );

      const { instruction, dispute } = await client.buildChallengeBountyIx({
        challenger,
        respondent,
        workspace: wsAddress,
        bountyId: onChainBounty.bountyId,
        challengeEvidenceHash: challengeBytes,
        arbiterCandidates: rawArbiters.map((a) => address(a)),
      });

      const sig = await signAndSendDevnetInstruction(pair, instruction);
      await pollBountyUntil(
        client,
        bountyAddress,
        (acc) => acc.status === "Disputed",
      );

      await saveDisputeMetadata({
        dispute_pda: String(dispute),
        bounty_pda: chainRecord.bounty_pda,
        challenge_evidence_payload: challengePayload,
      });
      await patchMetadata({ status: "DISPUTED" });

      setStatus("DISPUTED");
      await refreshDisputeState();
      setFeedback(`Dispute opened on Devnet (${sig.slice(0, 8)}…).`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to open dispute.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitDefense(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const pair = await ensureWallet();
      const respondent = toPayerAddress(pair);
      const wsAddress = address(chainRecord.workspace_pda);
      const bountyAddress = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(bountyAddress);
      if (!onChainBounty) {
        throw new Error("Bounty account not found on Devnet.");
      }

      const [derivedDispute] = await deriveDisputePda(bountyAddress);
      const activeDisputeAddr = disputePda || String(derivedDispute);

      const defensePayload = {
        bounty_pda: chainRecord.bounty_pda,
        respondent: pair.account.address,
        url: defenseUrl.trim() || null,
        notes: defenseNotes.trim(),
      };
      const { raw: defenseBytes } = await computeSha256Digest(
        JSON.stringify(defensePayload),
      );

      const ix = await client.buildSubmitDefenseIx({
        respondent,
        workspace: wsAddress,
        bountyId: onChainBounty.bountyId,
        defenseEvidenceHash: defenseBytes,
      });

      const sig = await signAndSendDevnetInstruction(pair, ix);

      await saveDisputeMetadata({
        dispute_pda: activeDisputeAddr,
        bounty_pda: chainRecord.bounty_pda,
        defense_evidence_payload: defensePayload,
      });

      await refreshDisputeState();
      setFeedback(`Defense bond & evidence submitted (${sig.slice(0, 8)}…).`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to submit defense.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleVoteDispute(side: "Challenger" | "Respondent") {
    setErrorMessage("");
    setFeedback("");
    setBusy(true);
    try {
      if (!chainRecord?.bounty_pda || !chainRecord?.workspace_pda) {
        throw new Error("Missing on-chain bounty PDA metadata.");
      }
      const pair = await ensureWallet();
      const arbiter = toPayerAddress(pair);
      const wsAddress = address(chainRecord.workspace_pda);
      const bountyAddress = address(chainRecord.bounty_pda);
      const client = new KredoworkClient(devnetRpc);

      const onChainBounty = await client.fetchBounty(bountyAddress);
      if (!onChainBounty) {
        throw new Error("Bounty account not found on Devnet.");
      }

      const ix = await client.buildVoteDisputeIx({
        arbiter,
        workspace: wsAddress,
        bountyId: onChainBounty.bountyId,
        side,
      });

      const sig = await signAndSendDevnetInstruction(pair, ix);
      await new Promise((r) => setTimeout(r, 1200));
      await refreshDisputeState();
      setFeedback(`Arbiter vote cast for ${side} (${sig.slice(0, 8)}…).`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to cast arbiter vote.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleResolveDispute() {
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

      const [onChainBounty, onChainWorkspace, disputeRes] = await Promise.all([
        client.fetchBounty(bountyAddress),
        client.fetchWorkspace(wsAddress),
        client.fetchDisputeByBounty(bountyAddress),
      ]);

      if (!onChainBounty || !onChainWorkspace || !disputeRes) {
        throw new Error(
          "Could not load bounty, workspace, or dispute from Devnet.",
        );
      }

      const d = disputeRes.data;
      const challengerWins =
        d.status === "ResolvedForChallenger" ||
        d.votesForChallenger > d.votesForRespondent;

      const winner = challengerWins ? d.challenger : d.respondent;
      const loser = challengerWins ? d.respondent : d.challenger;

      const [winnerRepPda] = await deriveReputationProfilePda(winner);
      const [loserRepPda] = await deriveReputationProfilePda(loser);
      const [winnerRepAcc, loserRepAcc] = await Promise.all([
        client.fetchReputationProfile(winnerRepPda),
        client.fetchReputationProfile(loserRepPda),
      ]);

      let reviewerRep: Address | null = null;
      if (onChainBounty.rejectedBy) {
        const [revRepPda] = await deriveReputationProfilePda(
          onChainBounty.rejectedBy,
        );
        const revRepAcc = await client.fetchReputationProfile(revRepPda);
        if (revRepAcc) reviewerRep = revRepPda;
      }

      const ix = await client.buildResolveDisputeIx({
        caller,
        workspace: wsAddress,
        sponsor: onChainBounty.sponsor,
        winner,
        loser,
        feeRecipient: onChainWorkspace.authority,
        bountyId: onChainBounty.bountyId,
        arbiters: d.arbiters,
        winnerReputation: winnerRepAcc ? winnerRepPda : null,
        loserReputation: loserRepAcc ? loserRepPda : null,
        reviewerReputation: reviewerRep,
      });

      const sig = await signAndSendDevnetInstruction(pair, ix);
      await pollBountyUntil(
        client,
        bountyAddress,
        (acc) => acc.status === "Completed",
      );

      await patchMetadata({ status: "COMPLETED" });
      await refreshDisputeState();
      setStatus("COMPLETED");
      setSecondsLeft(0);
      setFeedback(
        `Dispute resolved and escrow settled on Devnet (${sig.slice(0, 8)}…).`,
      );
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to resolve dispute.",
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

  const canOpenDispute =
    (status === "PRE_APPROVED" && !windowEndedOnChain && secondsLeft > 0) ||
    status === "REJECTED";
  const showDisputeSection =
    canOpenDispute || status === "DISPUTED" || Boolean(disputeAccount);

  const connectedPubkey = walletPair?.account.address ?? "";
  const isAuthorizedReviewer = Boolean(
    connectedPubkey && workspaceReviewers.includes(connectedPubkey),
  );
  const isArbiter = Boolean(
    disputeAccount &&
      connectedPubkey &&
      disputeAccount.arbiters.map(String).includes(connectedPubkey),
  );
  const disputeDeadlinePassed = Boolean(
    disputeAccount &&
      Math.floor(Date.now() / 1000) >= Number(disputeAccount.deadlineTs),
  );
  const canResolveDispute = Boolean(
    disputeAccount &&
      (disputeAccount.status !== "Open" ||
        disputeAccount.votesForChallenger >= 2 ||
        disputeAccount.votesForRespondent >= 2 ||
        disputeDeadlinePassed),
  );

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-360 flex-col px-4 sm:px-6 md:px-8 lg:px-[6.25%]">
      {/* Header */}
      <SiteHeader
        actions={
          <button
            type="button"
            onClick={() =>
              void ensureWallet().catch((e) =>
                setErrorMessage(
                  e instanceof Error ? e.message : "Wallet error",
                ),
              )
            }
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-[#171a15] px-3 text-xs font-medium text-white transition-colors hover:bg-[#30372c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime sm:px-3.5"
          >
            <Wallet size={16} aria-hidden="true" />
            <span className="hidden sm:inline">
              {walletPair
                ? shortKey(walletPair.account.address)
                : "Connect wallet"}
            </span>
          </button>
        }
      />

      <div className="mx-auto w-full max-w-260 flex-1 py-6 sm:py-10">
        <Link
          href="/bounties"
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded px-1 text-xs text-[#5f645b] no-underline transition-colors hover:text-[#171a15] focus-visible:outline-2 focus-visible:outline-lime"
        >
          <ArrowLeft size={16} aria-hidden="true" /> {t("reputation.allBounties")}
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
          <h2
            id="status-title"
            className="m-0 mb-6 text-lg font-semibold text-[#171a15]"
          >
            {t("bounties.statusTitle")}
          </h2>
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
                    {t(`bounties.status.${step}`)}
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
                  ? t("bounties.challengeWindow")
                  : status === "OPEN" || status === "CLAIMED"
                    ? t("bounties.timeToSubmit")
                    : t("bounties.reviewWindow")}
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
                    : "A bonded dispute resolution is in progress."}
              </span>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            {/* Acciones */}
            <section className={CARD} aria-labelledby="action-title">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <h2
                  id="action-title"
                  className="m-0 text-lg font-semibold text-[#171a15]"
                >
                  Bounty actions
                </h2>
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
                    <button
                      className={BTN_PRIMARY}
                      type="submit"
                      disabled={busy}
                    >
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
                  {connectedPubkey && !isAuthorizedReviewer && (
                    <p className="m-0 w-full border border-[#e3b9b2] bg-[#fbece9] p-2.5 text-xs text-[#a24132]">
                      Connected wallet ({shortKey(connectedPubkey)}) is not in
                      this workspace&apos;s authorized reviewers list.
                    </p>
                  )}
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
                      className={BTN_PRIMARY}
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
                    {status === "PRE_APPROVED" && secondsLeft > 0
                      ? "Wait for the optimistic challenge window to finish, or open a bonded dispute below."
                      : "Switch roles above or wait for the current stage window to complete."}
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

            {/* Disputas */}
            {showDisputeSection && (
              <section
                className={`${CARD} flex flex-col gap-5`}
                aria-labelledby="dispute-title"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className="grid size-9 place-items-center rounded-md bg-[#eaf3e4] text-[#3f7a2a]"
                    >
                      <Scale size={17} />
                    </div>
                    <div>
                      <h2
                        id="dispute-title"
                        className="m-0 text-lg font-semibold text-[#171a15]"
                      >
                        Bonded Arbitration
                      </h2>
                      <p className="m-0 text-xs text-[#6b7066]">
                        {disputePda
                          ? `Dispute PDA: ${shortKey(disputePda)}`
                          : "3-arbiter quorum resolution on Solana Devnet"}
                      </p>
                    </div>
                  </div>
                  {disputeAccount && (
                    <span className="rounded-full bg-[#fbece9] px-2.5 py-0.5 text-xs font-medium text-[#a24132]">
                      {disputeAccount.status}
                    </span>
                  )}
                </div>

                {/* Paso 1: Abrir disputa cuando está REJECTED o PRE_APPROVED en ventana */}
                {!disputeAccount && canOpenDispute && (
                  <form
                    className="flex flex-col items-stretch gap-4 sm:items-start"
                    onSubmit={handleOpenDispute}
                  >
                    <p className="m-0 text-[13px] leading-6 text-[#5f645b]">
                      {status === "REJECTED"
                        ? "Challenge the rejection by posting a challenge bond and nominating 3 independent arbiters."
                        : "Challenge this pre-approval before the optimistic window closes."}
                    </p>

                    <label className="flex w-full flex-col gap-1.5 text-xs font-medium text-[#3d4439]">
                      Supporting link (optional)
                      <input
                        className={`${INPUT} h-11`}
                        type="url"
                        value={challengeUrl}
                        onChange={(e) => setChallengeUrl(e.target.value)}
                        placeholder="https://github.com/..."
                      />
                    </label>

                    <label className="flex w-full flex-col gap-1.5 text-xs font-medium text-[#3d4439]">
                      Challenge rationale & evidence
                      <textarea
                        className={`${INPUT} resize-y py-2.5`}
                        required
                        rows={3}
                        value={challengeNotes}
                        onChange={(e) => setChallengeNotes(e.target.value)}
                        placeholder="Explain why the acceptance criteria were or were not met"
                      />
                    </label>

                    <div className="flex w-full flex-col gap-2">
                      <span className="text-xs font-medium text-[#3d4439]">
                        Arbiter panel (3 unique public Solana addresses)
                      </span>
                      <input
                        className={`${INPUT} h-11 font-mono`}
                        required
                        placeholder="Arbiter 1 pubkey"
                        value={arbiter1}
                        onChange={(e) => setArbiter1(e.target.value)}
                      />
                      <input
                        className={`${INPUT} h-11 font-mono`}
                        required
                        placeholder="Arbiter 2 pubkey"
                        value={arbiter2}
                        onChange={(e) => setArbiter2(e.target.value)}
                      />
                      <input
                        className={`${INPUT} h-11 font-mono`}
                        required
                        placeholder="Arbiter 3 pubkey"
                        value={arbiter3}
                        onChange={(e) => setArbiter3(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className={BTN_DANGER}
                    >
                      {busy ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Gavel size={16} aria-hidden="true" />
                      )}
                      {busy ? "Opening dispute..." : "Post bond & open dispute"}
                    </button>
                  </form>
                )}

                {/* Paso 2: Disputa activa on-chain */}
                {disputeAccount && (
                  <div className="flex flex-col gap-5">
                    <dl className="m-0 grid grid-cols-1 gap-3 border-y border-line py-4 text-xs sm:grid-cols-3">
                      <div>
                        <dt className="text-[#6b7066]">Challenger</dt>
                        <dd className="m-0 mt-1 font-mono font-medium text-[#171a15]">
                          {shortKey(String(disputeAccount.challenger))}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#6b7066]">Respondent</dt>
                        <dd className="m-0 mt-1 font-mono font-medium text-[#171a15]">
                          {shortKey(String(disputeAccount.respondent))}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#6b7066]">Arbiter votes</dt>
                        <dd className="m-0 mt-1 font-semibold text-[#171a15]">
                          Challenger {disputeAccount.votesForChallenger} :{" "}
                          {disputeAccount.votesForRespondent} Respondent
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-col gap-1.5 text-xs">
                      <span className="font-medium text-[#3d4439]">
                        Assigned arbiters
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {disputeAccount.arbiters.map((arb, i) => (
                          <span
                            key={i}
                            className="rounded border border-line bg-soft px-2.5 py-1 font-mono text-[11px] text-[#171a15]"
                          >
                            {shortKey(String(arb))}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Defensa del Respondent */}
                    {disputeAccount.status === "Open" &&
                      !disputeAccount.defenseEvidenceHash && (
                        <form
                          className="flex flex-col items-stretch gap-3 border-t border-line pt-4 sm:items-start"
                          onSubmit={handleSubmitDefense}
                        >
                          <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                            Submit respondent defense
                          </h3>
                          <p className="m-0 text-xs text-[#5f645b]">
                            The respondent (
                            {shortKey(String(disputeAccount.respondent))}) can
                            match the bond and submit counter-evidence.
                          </p>
                          <input
                            className={`${INPUT} h-11`}
                            type="url"
                            value={defenseUrl}
                            onChange={(e) => setDefenseUrl(e.target.value)}
                            placeholder="Defense reference URL (optional)"
                          />
                          <textarea
                            className={`${INPUT} resize-y py-2.5`}
                            required
                            rows={3}
                            value={defenseNotes}
                            onChange={(e) => setDefenseNotes(e.target.value)}
                            placeholder="Present your defense evidence for the arbiters"
                          />
                          <button
                            type="submit"
                            disabled={busy}
                            className={BTN_PRIMARY}
                          >
                            {busy ? (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <ShieldCheck size={16} aria-hidden="true" />
                            )}
                            Post defense bond & submit
                          </button>
                        </form>
                      )}

                    {/* Votación de Árbitros */}
                    {disputeAccount.status === "Open" && (
                      <div className="flex flex-col items-stretch gap-3 border-t border-line pt-4 sm:items-start">
                        <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                          Arbiter voting
                        </h3>
                        <p className="m-0 text-xs text-[#5f645b]">
                          {isArbiter
                            ? "Your connected wallet is on the arbiter panel. Cast your binding vote:"
                            : "Connect an assigned arbiter wallet to vote on this dispute."}
                        </p>
                        <div className="flex w-full flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            disabled={busy || Boolean(connectedPubkey && !isArbiter)}
                            className={BTN_PRIMARY}
                            onClick={() => void handleVoteDispute("Challenger")}
                          >
                            Vote for Challenger
                          </button>
                          <button
                            type="button"
                            disabled={busy || Boolean(connectedPubkey && !isArbiter)}
                            className={BTN_DANGER}
                            onClick={() => void handleVoteDispute("Respondent")}
                          >
                            Vote for Respondent
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Resolución final y liquidación */}
                    {status === "DISPUTED" && canResolveDispute && (
                      <div className="flex flex-col items-stretch gap-3 border-t border-line pt-4 sm:items-start">
                        <h3 className="m-0 text-sm font-semibold text-[#171a15]">
                          Settle dispute on-chain
                        </h3>
                        <p className="m-0 text-xs text-[#5f645b]">
                          Quorum or deadline reached. Execute final settlement to
                          distribute escrow, bonds, and arbiter rewards.
                        </p>
                        <button
                          type="button"
                          disabled={busy}
                          className={BTN_PRIMARY}
                          onClick={() => void handleResolveDispute()}
                        >
                          {busy ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <HandCoins size={16} aria-hidden="true" />
                          )}
                          Resolve & settle dispute
                        </button>
                      </div>
                    )}
                  </div>
                )}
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
            <div className="mt-3 flex flex-col gap-1">
              {chainRecord?.creator_pubkey && (
                <Link
                  href={`/profile/${encodeURIComponent(chainRecord.creator_pubkey)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[#2f5d1c] underline-offset-4 hover:underline"
                >
                  View sponsor reputation
                  <ExternalLink size={13} aria-hidden="true" />
                </Link>
              )}
              {onChainClaimant && (
                <Link
                  href={`/profile/${encodeURIComponent(onChainClaimant)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-[#2f5d1c] underline-offset-4 hover:underline"
                >
                  View contributor reputation
                  <ExternalLink size={13} aria-hidden="true" />
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
