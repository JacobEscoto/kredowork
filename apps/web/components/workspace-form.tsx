"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  FileText,
  LoaderCircle,
  Plus,
  Trash2,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import SiteHeader from "@/components/site-header";
import { PAGE_MAIN, INPUT, BTN_PRIMARY, BTN_OUTLINE } from "@/lib/ui";
import { address, isAddress } from "@solana/kit";
import { useTranslation } from "@/components/language-provider";
import { KredoworkClient } from "@/lib/anchor/client";
import {
  connectBrowserWallet,
  devnetRpc,
  signAndSendDevnetInstruction,
  toPayerAddress,
  type WalletAccountPair,
} from "@/lib/solana/wallet-tx";

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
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
      <h2 className="m-0 text-base font-semibold font-headings text-[#171a15]">{children}</h2>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  const { translate: t } = useTranslation();
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-[#3d4439]">
      <span className="flex items-center justify-between gap-3">
        {label}
        {required && (
          <b className="text-xs font-normal text-[#6b7066]">{t("workspace.required")}</b>
        )}
      </span>
      {children}
    </label>
  );
}

function HoursField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex h-11 items-center gap-2 rounded-md border border-[#cfd5c9] bg-white px-3 focus-within:border-[#171a15] focus-within:ring-2 focus-within:ring-lime/40">
        <input
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none sm:text-sm"
          type="number"
          min="1"
          max="8760"
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="text-xs text-[#6b7066]">hours</span>
      </div>
    </Field>
  );
}

export function WorkspaceForm() {
  const router = useRouter();
  const { translate: t } = useTranslation();
  const [reviewers, setReviewers] = useState([""]);
  const [reviewerError, setReviewerError] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [description, setDescription] = useState("");
  const [claimWindow, setClaimWindow] = useState("72");
  const [workWindow, setWorkWindow] = useState("168");
  const [reviewWindow, setReviewWindow] = useState("48");
  const [quorum, setQuorum] = useState("1");

  const [walletPair, setWalletPair] = useState<WalletAccountPair | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [txError, setTxError] = useState("");

  const updateReviewer = (index: number, value: string) =>
    setReviewers((current) =>
      current.map((reviewer, i) => (i === index ? value : reviewer)),
    );
  const addReviewer = () =>
    setReviewers((current) =>
      current.length < 8 ? [...current, ""] : current,
    );
  const removeReviewer = (index: number) =>
    setReviewers((current) => current.filter((_, i) => i !== index));

  const activeReviewers = reviewers.map((r) => r.trim()).filter(Boolean);

  async function handlePublishWorkspace() {
    setTxError("");
    setSubmitting(true);
    try {
      const pair = walletPair ?? (await connectBrowserWallet());
      setWalletPair(pair);

      const authority = toPayerAddress(pair);
      const workspaceId = BigInt(Date.now());
      const feeBps = 250;
      const challengeBondBps = 500;
      const optimisticWindowSec = Number(reviewWindow) * 3600;
      const reviewTimeoutSecs = Number(workWindow) * 3600;
      const quorumThreshold = Math.min(
        Math.max(1, Number(quorum) || 1),
        activeReviewers.length,
      );

      const client = new KredoworkClient(devnetRpc);
      const { instruction, workspace } =
        await client.buildInitializeWorkspaceIx(authority, {
          workspaceId,
          quorumThreshold,
          maxSubmissionAttempts: 3,
          challengeWindowSecs: BigInt(optimisticWindowSec),
          reviewTimeoutSecs: BigInt(reviewTimeoutSecs),
          feeBps,
          bondBps: challengeBondBps,
          reviewers: activeReviewers.map((r) => address(r)),
        });

      await signAndSendDevnetInstruction(pair, instruction);

      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace_pda: workspace,
          authority_pubkey: pair.account.address,
          name: workspaceName.trim(),
          description: description.trim(),
          reviewers: activeReviewers,
          fee_bps: feeBps,
          challenge_bond_bps: challengeBondBps,
          optimistic_window_sec: optimisticWindowSec,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(
          payload.error || t("workspace.createdFailed"),
        );
      }

      router.push("/bounties/new");
      router.refresh();
    } catch (err) {
      setTxError(
        err instanceof Error ? err.message : t("workspace.createFailed"),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />
      <div className="grid flex-1 grid-cols-1 items-start gap-10 py-8 sm:py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-14 lg:py-12">
        <section className="w-full max-w-155" aria-labelledby="workspace-title">
          <h1
            id="workspace-title"
            className="m-0 text-[clamp(2.5rem,7vw,3.75rem)] font-semibold font-headings leading-none tracking-[-0.055em] text-[#171a15]"
          >
            {t("workspace.createTitle")}
            <br />
            {t("workspace.createSuffix")}
            <span className="text-lime">.</span>
          </h1>
          <p className="mb-8 mt-4 max-w-115 text-sm leading-7 text-[#5f645b] sm:text-[15px]">
            {t("workspace.intro")}
          </p>
          {!reviewed ? (
            <form
              className="flex flex-col gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                const unique = new Set(activeReviewers);
                if (
                  activeReviewers.length < 1 ||
                  activeReviewers.length > 8 ||
                  activeReviewers.some((reviewer) => !isAddress(reviewer)) ||
                  unique.size !== activeReviewers.length
                ) {
                  setReviewerError(t("workspace.reviewersInvalid"));
                  return;
                }
                if (
                  [claimWindow, workWindow, reviewWindow].some(
                    (window) =>
                      !Number.isInteger(Number(window)) || Number(window) <= 0,
                  )
                ) {
                  setReviewerError(t("workspace.windowsInvalid"));
                  return;
                }
                setReviewerError("");
                setTxError("");
                setReviewed(true);
              }}
            >
              <SectionTitle icon={FileText}>{t("workspace.workspaceDetails")}</SectionTitle>

              <Field label={t("workspace.workspaceName")} required>
                <input
                  className={`${INPUT} h-11`}
                  required
                  maxLength={60}
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder={t("workspace.createTitlePlaceholder")}
                />
              </Field>

              <Field label={t("workspace.description")}>
                <textarea
                  className={`${INPUT} resize-y py-2.5`}
                  maxLength={280}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("workspace.descriptionPlaceholder")}
                />
              </Field>

              <SectionTitle icon={Users}>{t("workspace.authorizedReviewers")}</SectionTitle>
              <p className="m-0 text-xs leading-6 text-[#6b7066]">
                {t("workspace.reviewerHint")}
              </p>
              <p
                className="m-0 border border-[#e4c5a3] bg-[#fffaf4] p-3 text-xs leading-6 text-[#59442f]"
                role="note"
              >
                {t("workspace.authorityReviewerInfo")}{" "}
                {t("workspace.independentReviewers")}
              </p>

              <div className="flex flex-col gap-2.5">
                {reviewers.map((reviewer, index) => (
                  <div className="flex items-center gap-2" key={index}>
                    <label className="sr-only" htmlFor={`reviewer-${index}`}>
                      {t("workspace.reviewerAddress", { index: index + 1 })}
                    </label>
                    <input
                      className={`${INPUT} h-11 min-w-0 flex-1 font-mono`}
                      id={`reviewer-${index}`}
                      required={index === 0}
                      pattern="[1-9A-HJ-NP-Za-km-z]{32,44}"
                      title={t("workspace.reviewerAddressTitle")}
                      value={reviewer}
                      onChange={(e) => updateReviewer(index, e.target.value)}
                      placeholder={t("workspace.reviewerAddressPlaceholder")}
                      spellCheck={false}
                    />
                    {reviewers.length > 1 && (
                      <button
                        type="button"
                        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border border-[#cfd5c9] bg-white text-[#6b7066] hover:border-[#e3b9b2] hover:text-[#a24132]"
                        aria-label={t("workspace.removeReviewer", { index: index + 1 })}
                        onClick={() => removeReviewer(index)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  className={BTN_OUTLINE}
                  onClick={addReviewer}
                  disabled={reviewers.length >= 8}
                >
                  <Plus size={16} /> {t("workspace.addReviewer")}
                </button>
                <label className="flex items-center justify-between gap-3 text-xs font-medium text-[#3d4439] sm:justify-end">
                  {t("workspace.approvalQuorum")}
                  <input
                    className={`${INPUT} h-11 w-20 text-center`}
                    type="number"
                    min="1"
                    max={Math.max(1, activeReviewers.length)}
                    value={quorum}
                    onChange={(e) => setQuorum(e.target.value)}
                  />
                </label>
              </div>

              <SectionTitle icon={Clock3}>{t("workspace.defaultTimeWindows")}</SectionTitle>
              <p className="m-0 text-xs text-[#6b7066]">
                {t("workspace.windowsNote")}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <HoursField
                  label={t("workspace.claim")}
                  value={claimWindow}
                  onChange={setClaimWindow}
                />
                <HoursField
                  label={t("workspace.work")}
                  value={workWindow}
                  onChange={setWorkWindow}
                />
                <HoursField
                  label={t("workspace.review")}
                  value={reviewWindow}
                  onChange={setReviewWindow}
                />
              </div>
              {reviewerError && (
                <p className="m-0 text-xs text-[#a24132]" role="alert">
                  {reviewerError}
                </p>
              )}
              <button
                className={`${BTN_PRIMARY} mt-1 self-start`}
                type="submit"
              >
                {t("workspace.reviewSubmit")}
                <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-start gap-4 border border-[#e6e9e3] bg-white p-4 sm:p-7">
              <div className="grid place-items-center w-9 h-9 rounded-full bg-[#f0f5ec] text-[#528d3a] font-bold">
                ✓
              </div>
              <h2 className="m-0 text-xl font-semibold font-headings text-[#171a15]">
                {t("workspace.reviewYourWorkspace")}
              </h2>
              <p className="m-0 text-xs text-muted">
                {t("workspace.signWalletHint")}
              </p>
              <dl className="w-full m-0 divide-y divide-line border-y border-line text-xs text-[13px]">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-muted">{t("workspace.reviewName")}</dt>
                  <dd className="m-0 font-medium text-[#171a15]">
                    {workspaceName}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-muted">
                    {t("workspace.reviewersQuorum", { quorum })}
                  </dt>
                  <dd className="m-0 font-medium text-[#171a15]">
                    {activeReviewers.length}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-muted">{t("workspace.timeWindows")}</dt>
                  <dd className="m-0 font-medium text-[#171a15]">
                    {claimWindow} h claim · {workWindow} h work · {reviewWindow}{" "}
                    h review
                  </dd>
                </div>
              </dl>

              <div className="flex w-full flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  className={BTN_PRIMARY}
                  onClick={() => void handlePublishWorkspace()}
                >
                  {submitting ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Wallet size={16} />
                  )}
                  {submitting
                    ? t("workspace.signingOnDevnet")
                    : t("workspace.signAndCreateWorkspace")}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  className={BTN_OUTLINE}
                  onClick={() => setReviewed(false)}
                >
                  <ArrowLeft size={16} /> {t("workspace.backToEditing")}
                </button>
              </div>

              {txError && (
                <p
                  role="alert"
                  className="m-0 w-full border border-[#e3b9b2] bg-[#fbece9] p-3 text-xs text-[#a24132]"
                >
                  {txError}
                </p>
              )}
            </div>
          )}
        </section>
        <aside className="flex flex-col gap-5 border border-line bg-soft p-5 sm:p-7 lg:sticky lg:top-6">
          <h2 className="m-0 text-2xl font-semibold font-headings tracking-[-0.04em] leading-tight text-[#171a15]">
            {t("workspace.sharedPlace")}
          </h2>
          <p className="m-0 text-xs text-[#646a60] leading-relaxed">
            {t("workspace.sharedPlaceBody")}
          </p>
          <div className="flex flex-col gap-3 pt-4 border-t border-line text-xs text-[#3d4439]">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-[#528d3a]">01</span>
              <span>{t("workspace.transparentReviews")}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-[#528d3a]">02</span>
              <span>{t("workspace.workspaceDefinedRules")}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-[#528d3a]">03</span>
              <span>{t("common.openCoordination")}</span>
            </div>
          </div>
          <Link
            href="/bounties/new"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#242820] no-underline pb-1 border-b border-lime self-start"
          >
            {t("workspace.postBounty")} <ArrowRight size={14} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
