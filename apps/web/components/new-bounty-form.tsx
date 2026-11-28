"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Brand from "@/components/brand";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Coins,
  Copy,
  FileText,
  Hash,
  LoaderCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { address } from "@solana/kit";
import { KredoworkClient } from "@/lib/anchor/client";
import {
  connectBrowserWallet,
  devnetRpc,
  signAndSendDevnetInstruction,
  toPayerAddress,
  type WalletAccountPair,
} from "@/lib/solana/wallet-tx";

export type WorkspaceOption = {
  workspace_pda: string;
  name: string;
  fee_bps?: number;
};

async function computeSpecDigest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const raw = new Uint8Array(digest);
  const hex = Array.from(raw, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return { raw, hex };
}

const INPUT =
  "w-full rounded-md border border-[#cfd5c9] bg-white px-3 text-base text-[#171a15] placeholder:text-[#9aa095] focus:border-[#171a15] focus:outline-none focus:ring-2 focus:ring-lime/40 sm:text-sm";

const BTN =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 sm:w-auto";
const BTN_PRIMARY = `${BTN} border-0 bg-[#171a15] font-medium text-white hover:bg-[#30372c] focus-visible:outline-[#171a15]`;
const BTN_OUTLINE = `${BTN} border border-[#cfd5c9] bg-white font-medium text-[#171a15] hover:border-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-lime`;

function Field({
  label,
  required,
  hint,
  counter,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  counter?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-[#3d4439]">
      <span className="flex items-center justify-between gap-3">
        {label}
        {required && (
          <b className="text-xs font-normal text-[#6b7066]">Required</b>
        )}
      </span>
      {children}
      {(hint || counter) && (
        <span className="flex justify-between gap-3 text-xs font-normal text-[#6b7066]">
          <span>{hint}</span>
          {counter && <span className="tabular-nums">{counter}</span>}
        </span>
      )}
    </label>
  );
}

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: typeof FileText;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-t border-line pt-5">
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-md bg-[#eaf3e4] text-[#3f7a2a]"
      >
        <Icon size={16} />
      </span>
      <h2 className="m-0 text-base font-semibold text-[#171a15]">{children}</h2>
    </div>
  );
}

export function NewBountyForm({
  workspaces = [],
}: {
  workspaces?: WorkspaceOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [criteria, setCriteria] = useState("");
  const [workspacePda, setWorkspacePda] = useState(
    workspaces[0]?.workspace_pda ?? "",
  );
  const [reward, setReward] = useState("");
  const [deadline, setDeadline] = useState("");
  const [specHash, setSpecHash] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [copied, setCopied] = useState(false);

  const [walletPair, setWalletPair] = useState<WalletAccountPair | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [txError, setTxError] = useState("");

  useEffect(() => {
    if (!workspacePda && workspaces[0]?.workspace_pda) {
      setWorkspacePda(workspaces[0].workspace_pda);
    }
  }, [workspacePda, workspaces]);

  useEffect(() => {
    let current = true;
    const specification = JSON.stringify({
      title: title.trim(),
      description: description.trim(),
      criteria: criteria.trim(),
    });
    if (!title.trim() && !description.trim() && !criteria.trim()) {
      setSpecHash("");
      return () => {
        current = false;
      };
    }
    computeSpecDigest(specification).then(({ hex }) => {
      if (current) setSpecHash(hex);
    });
    return () => {
      current = false;
    };
  }, [title, description, criteria]);

  const selectedWorkspace = workspaces.find(
    (w) => w.workspace_pda === workspacePda,
  );

  const copyHash = async () => {
    if (!specHash) return;
    try {
      await navigator.clipboard.writeText(specHash);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  async function handlePublishBounty() {
    setTxError("");
    setSubmitting(true);
    try {
      if (!workspacePda) {
        throw new Error("Create or select a workspace first.");
      }

      const pair = walletPair ?? (await connectBrowserWallet());
      setWalletPair(pair);

      const sponsor = toPayerAddress(pair);
      const wsAddress = address(workspacePda);
      const client = new KredoworkClient(devnetRpc);

      const wsOnChain = await client.fetchWorkspace(wsAddress);
      if (!wsOnChain) {
        throw new Error("Selected workspace was not found on Solana Devnet.");
      }
      if (wsOnChain.isPaused) {
        throw new Error("This workspace is currently paused.");
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        criteria: criteria.trim(),
      };
      const { raw: specHashBytes, hex: specHashHex } = await computeSpecDigest(
        JSON.stringify(payload),
      );

      const rewardLamports = BigInt(Math.round(Number(reward) * 1_000_000_000));
      if (rewardLamports <= 0) {
        throw new Error("Reward amount must be greater than zero.");
      }

      const deadlineTs = Math.floor(
        new Date(`${deadline}T23:59:59Z`).getTime() / 1000,
      );

      const { instruction, bounty, vault } = await client.buildCreateBountyIx({
        sponsor,
        workspace: wsAddress,
        bountyId: wsOnChain.bountyCount,
        rewardAmount: rewardLamports,
        specHash: specHashBytes,
        deadlineTs: BigInt(deadlineTs),
      });

      const txSignature = await signAndSendDevnetInstruction(pair, instruction);

      const res = await fetch("/api/bounties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bounty_pda: bounty,
          workspace_pda: workspacePda,
          vault_pda: vault,
          creator_pubkey: pair.account.address,
          reward_lamports: rewardLamports.toString(),
          spec_hash: specHashHex,
          spec_title: payload.title,
          spec_payload: payload,
          global_deadline_ts: deadlineTs,
          last_tx_signature: txSignature,
        }),
      });

      const resBody = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(
          resBody.error || "Bounty created on-chain, but metadata save failed.",
        );
      }

      router.push("/bounties");
      router.refresh();
    } catch (err) {
      setTxError(
        err instanceof Error ? err.message : "Failed to publish bounty.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const formatDeadline = () =>
    deadline
      ? new Date(`${deadline}T12:00:00`).toLocaleDateString("en", {
          dateStyle: "medium",
        })
      : "Not set";

  const today = new Date().toISOString().slice(0, 10);
  const usd =
    Number(reward) > 0
      ? (Number(reward) * 142.35).toLocaleString("en-US", {
          maximumFractionDigits: 0,
        })
      : null;

  const feePct = selectedWorkspace?.fee_bps
    ? `${(selectedWorkspace.fee_bps / 100).toFixed(2)}%`
    : "2.50%";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-360 flex-col px-4 sm:px-6 md:px-8 lg:px-[6.25%]">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b border-line lg:h-19.5">
        <Brand />
        <Link
          href="/bounties"
          className="inline-flex min-h-11 items-center gap-2 rounded px-1 text-xs text-[#5f645b] no-underline transition-colors hover:text-[#171a15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171a15]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Back to bounties</span>
        </Link>
      </header>

      <div className="grid flex-1 grid-cols-1 items-start gap-10 py-8 sm:py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-14 lg:py-12">
        <section
          className="w-full max-w-155"
          aria-labelledby="bounty-create-title"
        >
          <h1
            id="bounty-create-title"
            className="m-0 text-[clamp(2.5rem,7vw,3.75rem)] font-semibold leading-none tracking-[-0.055em] text-[#171a15]"
          >
            Clear work.
            <br />
            Real impact<span className="text-lime">.</span>
          </h1>
          <p className="mb-8 mt-4 max-w-115 text-sm leading-7 text-[#5f645b] sm:text-[15px]">
            Define the task, how it will be verified, and the reward held in
            escrow.
          </p>

          {workspaces.length === 0 ? (
            <div className="flex flex-col items-start gap-4 border border-[#e4c5a3] bg-[#fffaf4] p-6">
              <h2 className="m-0 text-base font-semibold text-[#171a15]">
                No workspaces available yet
              </h2>
              <p className="m-0 text-[13px] leading-6 text-[#59442f]">
                Every bounty belongs to a workspace that defines its reviewers
                and dispute rules. Create your first workspace on Devnet to
                publish a bounty.
              </p>
              <Link href="/workspaces/new" className={BTN_PRIMARY}>
                Create a workspace
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : !showReview ? (
            <form
              className="flex flex-col gap-5"
              onSubmit={async (event) => {
                event.preventDefault();
                const { hex } = await computeSpecDigest(
                  JSON.stringify({
                    title: title.trim(),
                    description: description.trim(),
                    criteria: criteria.trim(),
                  }),
                );
                setSpecHash(hex);
                setTxError("");
                setShowReview(true);
              }}
            >
              <SectionTitle icon={FileText}>Define the work</SectionTitle>

              <Field label="Task title" required counter={`${title.length}/90`}>
                <input
                  className={`${INPUT} h-11`}
                  required
                  maxLength={90}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Add RPC availability alerts"
                />
              </Field>

              <Field label="Workspace" required>
                <select
                  className={`${INPUT} h-11`}
                  required
                  value={workspacePda}
                  onChange={(event) => setWorkspacePda(event.target.value)}
                >
                  {workspaces.map((ws) => (
                    <option key={ws.workspace_pda} value={ws.workspace_pda}>
                      {ws.name} ({ws.workspace_pda.slice(0, 4)}…
                      {ws.workspace_pda.slice(-4)})
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Summary"
                required
                counter={`${description.length}/600`}
              >
                <textarea
                  className={`${INPUT} resize-y py-2.5`}
                  required
                  rows={3}
                  maxLength={600}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Task context and scope"
                />
              </Field>

              <Field
                label="Acceptance criteria"
                required
                hint="Used to create a SHA-256 fingerprint of the specification."
                counter={`${criteria.length}/3000`}
              >
                <textarea
                  className={`${INPUT} resize-y py-2.5`}
                  required
                  rows={5}
                  maxLength={3000}
                  value={criteria}
                  onChange={(event) => setCriteria(event.target.value)}
                  placeholder={
                    "Describe how the result will be checked\nOne criterion per line"
                  }
                />
              </Field>

              <div className="flex flex-col gap-2 border border-line bg-soft p-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#555a52]">
                  <Hash
                    size={16}
                    aria-hidden="true"
                    className="text-[#3f7a2a]"
                  />
                  <span className="font-medium">
                    Specification SHA-256 hash
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#3f6f2a] sm:ml-auto">
                    <i
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-lime"
                    />
                    Calculated on this device
                  </span>
                </div>
                <code className="break-all font-mono text-xs leading-5 text-[#171a15]">
                  {specHash ||
                    "Add a title, summary, and criteria to calculate the hash"}
                </code>
              </div>

              <SectionTitle icon={Coins}>Reward and deadline</SectionTitle>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Reward in escrow"
                  hint={usd ? `≈ $${usd} USD` : undefined}
                >
                  <div className="flex h-11 items-center gap-2 rounded-md border border-[#cfd5c9] bg-white px-3 focus-within:border-[#171a15] focus-within:ring-2 focus-within:ring-lime/40">
                    <input
                      className="h-full min-w-0 flex-1 border-0 bg-transparent text-base text-[#171a15] outline-none placeholder:text-[#9aa095] sm:text-sm"
                      type="number"
                      inputMode="decimal"
                      min="0.001"
                      max="1000000"
                      step="0.001"
                      required
                      value={reward}
                      onChange={(event) => setReward(event.target.value)}
                      placeholder="0.00"
                    />
                    <span className="rounded bg-[#f1f3ee] px-2 py-0.5 text-xs font-medium text-[#41463d]">
                      SOL
                    </span>
                  </div>
                </Field>

                <Field label="Deadline">
                  <input
                    className={`${INPUT} h-11`}
                    type="date"
                    required
                    min={today}
                    value={deadline}
                    onChange={(event) => setDeadline(event.target.value)}
                  />
                </Field>
              </div>

              <button type="submit" className={`${BTN_PRIMARY} mt-1`}>
                Review bounty
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-start gap-4 border border-[#e6e9e3] bg-white p-4 sm:p-7">
              <div
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-full bg-[#eaf3e4] text-[#3f7a2a]"
              >
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 className="m-0 text-xl font-semibold text-[#171a15]">
                  Review before signing
                </h2>
                <p className="m-0 mt-1 text-[13px] text-[#5f645b]">
                  Sign with your Solana Devnet wallet to lock {reward} SOL in
                  escrow.
                </p>
              </div>

              <dl className="m-0 w-full divide-y divide-line border-y border-line text-[13px]">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="shrink-0 text-[#6b7066]">Task</dt>
                  <dd className="m-0 min-w-0 wrap-break-word text-right font-medium text-[#171a15]">
                    {title}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="shrink-0 text-[#6b7066]">Workspace</dt>
                  <dd className="m-0 min-w-0 text-right font-medium text-[#171a15]">
                    {selectedWorkspace?.name ?? workspacePda}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="shrink-0 text-[#6b7066]">Reward in escrow</dt>
                  <dd className="m-0 text-right font-medium text-[#171a15]">
                    {reward} SOL
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="shrink-0 text-[#6b7066]">Deadline</dt>
                  <dd className="m-0 text-right font-medium text-[#171a15]">
                    {formatDeadline()}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3 text-xs">
                  <dt className="shrink-0 text-[#6b7066]">
                    Protocol fee (at settlement)
                  </dt>
                  <dd className="m-0 text-right text-[#6b7066]">{feePct}</dd>
                </div>
              </dl>

              <div className="flex w-full items-center gap-3 border border-line bg-soft p-3">
                <span className="shrink-0 text-xs font-medium text-[#6b7066]">
                  Spec hash
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#171a15]">
                  {specHash}
                </code>
                <button
                  type="button"
                  onClick={() => void copyHash()}
                  aria-label="Copy SHA-256 hash"
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md border border-[#cfd5c9] bg-white text-[#41463d] transition-colors hover:border-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-lime"
                >
                  {copied ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Copy size={16} aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex w-full flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  className={BTN_PRIMARY}
                  onClick={() => void handlePublishBounty()}
                >
                  {submitting ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Wallet size={16} aria-hidden="true" />
                  )}
                  {submitting
                    ? "Signing & locking escrow..."
                    : "Sign & fund bounty"}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  className={BTN_OUTLINE}
                  onClick={() => setShowReview(false)}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to editing
                </button>
              </div>

              {txError && (
                <p
                  role="alert"
                  className="m-0 w-full border border-[#e3b9b2] bg-[#fbece9] p-3 text-xs leading-normal text-[#a24132]"
                >
                  {txError}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Panel lateral */}
        <aside className="flex flex-col gap-5 border border-line bg-soft p-5 sm:p-7 lg:sticky lg:top-6">
          <h2 className="m-0 text-2xl font-semibold leading-tight tracking-[-0.04em] text-[#171a15]">
            Verifiable
            <br />
            from the start.
          </h2>
          <p className="m-0 text-[13px] leading-6 text-[#5f645b]">
            The SHA-256 hash identifies the task terms before a transaction is
            prepared.
          </p>
          <ul className="m-0 flex list-none flex-col gap-3 border-t border-line p-0 pt-4 text-[13px] text-[#3d4439]">
            {[
              { icon: Hash, text: "Hashed specification" },
              { icon: Coins, text: "Reward visible in escrow" },
              { icon: CalendarClock, text: "Clear deadline for everyone" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-md bg-[#eaf3e4] text-[#3f7a2a]"
                >
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <Link
            href="/workspaces/new"
            className="inline-flex min-h-11 items-center justify-center gap-2 self-stretch rounded-md border border-[#cfd5c9] bg-white px-4 text-xs font-medium text-[#171a15] no-underline transition-colors hover:border-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime sm:self-start"
          >
            Create a workspace
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </main>
  );
}
