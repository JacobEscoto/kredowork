"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";
import SiteHeader from "@/components/site-header";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Check,
  CircleUserRound,
  Copy,
  LoaderCircle,
  Pencil,
  X,
} from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import type { ReputationMetrics, WalletPublicProfile } from "@/lib/marketplace";
import { supabaseBrowser } from "@/lib/supabase/client";
import { BTN_PRIMARY, CARD, INPUT, PAGE_MAIN } from "@/lib/ui";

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
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [authUserId, setAuthUserId] = useState<string | null>(
    initialUserProfile?.user_id ?? null,
  );
  const [isOwner, setIsOwner] = useState(false);
  const [editing, setEditing] = useState(false);

  const [displayName, setDisplayName] = useState(
    initialUserProfile?.display_name ?? "",
  );
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialUserProfile?.avatar_url ?? null,
  );
  const [githubUsername] = useState<string | null>(
    initialUserProfile?.github_username ?? null,
  );

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const checkOwnership = useCallback(async () => {
    const { data } = await supabaseBrowser.auth.getUser();
    const u = data.user;
    if (!u) {
      setIsOwner(false);
      return;
    }

    setAuthUserId(u.id);
    const metaWallet = u.user_metadata?.wallet_address as string | undefined;
    if (metaWallet === wallet || initialUserProfile?.user_id === u.id) {
      setIsOwner(true);
      return;
    }

    const [{ data: userRow }, { data: identityRow }] = await Promise.all([
      supabaseBrowser
        .from("users")
        .select("primary_wallet_pubkey, display_name, avatar_url")
        .eq("id", u.id)
        .maybeSingle(),
      supabaseBrowser
        .from("user_identities")
        .select("user_id")
        .eq("user_id", u.id)
        .eq("provider", "solana_wallet")
        .eq("provider_subject", wallet)
        .maybeSingle(),
    ]);

    if (userRow?.primary_wallet_pubkey === wallet || Boolean(identityRow)) {
      setIsOwner(true);
      if (userRow?.display_name && !displayName) {
        setDisplayName(userRow.display_name);
      }
      if (userRow?.avatar_url && !avatarUrl) {
        setAvatarUrl(userRow.avatar_url);
      }
    }
  }, [avatarUrl, displayName, initialUserProfile?.user_id, wallet]);

  useEffect(() => {
    void checkOwnership();
  }, [checkOwnership]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type) || file.size > MAX_AVATAR_BYTES) {
      setFeedback({
        type: "error",
        text: "Please choose a JPG, PNG, WebP, or GIF image under 2 MB.",
      });
      e.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFeedback(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSaveProfile(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!authUserId) return;

    setSaving(true);
    setFeedback(null);

    try {
      let nextAvatarUrl = avatarUrl;

      if (selectedFile) {
        const ext = selectedFile.name.split(".").pop()?.toLowerCase() || "png";
        const filePath = `${authUserId}/avatar-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabaseBrowser.storage
          .from("avatars")
          .upload(filePath, selectedFile, {
            cacheControl: "3600",
            upsert: true,
            contentType: selectedFile.type,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabaseBrowser.storage
          .from("avatars")
          .getPublicUrl(filePath);

        nextAvatarUrl = publicUrlData.publicUrl;
      }

      const trimmedName = displayName.trim() || null;

      const { error: upsertError } = await supabaseBrowser.from("users").upsert(
        {
          id: authUserId,
          display_name: trimmedName,
          avatar_url: nextAvatarUrl,
          primary_wallet_pubkey: wallet,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

      if (upsertError) throw upsertError;

      await supabaseBrowser.auth.updateUser({
        data: {
          full_name: trimmedName,
          avatar_url: nextAvatarUrl,
          wallet_address: wallet,
        },
      });

      setAvatarUrl(nextAvatarUrl);
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setEditing(false);
      setFeedback({ type: "success", text: "Profile updated." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function copyWallet() {
    try {
      await navigator.clipboard.writeText(wallet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  const hasActivity = Boolean(
    profile &&
    (profile.bounties_completed ||
      profile.bounties_failed ||
      profile.reviews_completed ||
      profile.arbitrations_cast ||
      Number(profile.total_earned_lamports ?? 0) > 0),
  );

  const shownAvatar = previewUrl ?? avatarUrl;
  const headingName =
    displayName.trim() ||
    (githubUsername ? `@${githubUsername}` : null) ||
    (hasActivity ? "KredoWork contributor" : "New contributor");

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />
      <div className="mx-auto w-full max-w-230 flex-1 py-10 sm:py-12">
        <Link
          href="/bounties"
          className="inline-flex items-center gap-2 text-xs text-[#71766e] no-underline hover:text-[#171a15]"
        >
          <ArrowLeft size={15} /> All bounties
        </Link>

        <section className="flex flex-wrap items-center gap-5 border-b border-line py-8">
          <div className="inline-flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e6e9e3] bg-[#f8f9f7] text-[#3d4538]">
            {shownAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shownAvatar}
                alt=""
                referrerPolicy="no-referrer"
                className="block size-full object-cover"
              />
            ) : (
              <CircleUserRound size={32} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="m-0 text-[28px] font-semibold tracking-[-1.2px] text-[#171a15]">
                {headingName}
              </h1>
              {githubUsername && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e5dd] bg-[#f4f5f2] px-2.5 py-0.5 text-xs text-[#242820]">
                  <SiGithub size={12} /> @{githubUsername}
                </span>
              )}
            </div>

            <div className="mt-1.5 flex items-center gap-2">
              <p className="m-0 truncate font-mono text-xs text-muted">
                {wallet}
              </p>
              <button
                type="button"
                onClick={() => void copyWallet()}
                aria-label="Copy wallet address"
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded border border-line bg-white text-[#41463d] hover:border-[#171a15]"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasActivity && (
              <span className="inline-flex items-center gap-1.5 border border-[#cfe3c5] bg-[#f0f5ec] px-2.5 py-1 text-[11px] font-medium text-[#4d8437]">
                <BadgeCheck size={15} /> On-chain activity
              </span>
            )}

            {isOwner && (
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setEditing((prev) => !prev);
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#171a15] bg-white px-3 text-xs font-medium text-[#171a15] transition-colors hover:bg-[#f1f3ee]"
              >
                {editing ? (
                  <>
                    <X size={14} /> Cancel
                  </>
                ) : (
                  <>
                    <Pencil size={14} /> Edit profile
                  </>
                )}
              </button>
            )}
          </div>
        </section>

        {feedback && !editing && (
          <p
            role="status"
            className={`mb-0 mt-4 border p-3 text-xs ${
              feedback.type === "success"
                ? "border-[#cfe3c5] bg-[#f0f5ec] text-[#3f6f2a]"
                : "border-[#e3b9b2] bg-[#fbece9] text-[#a24132]"
            }`}
          >
            {feedback.text}
          </p>
        )}

        {/* Formulario inline de edición para el dueño de la wallet */}
        {isOwner && editing && (
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className={`${CARD} mt-6 flex flex-col gap-5`}
          >
            <h2 className="m-0 text-base font-semibold text-[#171a15]">
              Edit public profile
            </h2>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="group relative grid size-18 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-[#cfd5c9] bg-[#f4f6f2] text-[#2c3327]"
              >
                {shownAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shownAvatar}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="block size-full object-cover"
                  />
                ) : (
                  <CircleUserRound size={28} />
                )}
                <span className="absolute inset-0 grid place-items-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera size={18} />
                </span>
              </button>

              <div className="flex flex-col items-start gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-[#cfd5c9] bg-white px-3 text-xs font-medium text-[#171a15] hover:border-[#171a15]"
                >
                  <Camera size={14} />
                  Change profile photo
                </button>
                <span className="text-xs text-[#6b7066]">
                  JPG, PNG, WebP, or GIF up to 2 MB.
                </span>
              </div>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#242820]">
              Display name
              <input
                type="text"
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name or builder handle"
                className={`${INPUT} h-11`}
              />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={saving} className={BTN_PRIMARY}>
                {saving ? (
                  <>
                    <LoaderCircle size={15} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={15} />
                    Save profile
                  </>
                )}
              </button>
              {feedback && (
                <span className="text-xs text-[#a24132]">{feedback.text}</span>
              )}
            </div>
          </form>
        )}

        {hasActivity ? (
          <>
            <div className="grid grid-cols-3 gap-4 border-b border-line py-8 max-[760px]:grid-cols-1">
              <article className="flex flex-col gap-1.5 border border-line bg-white p-5">
                <span className="text-[11px] text-muted">
                  Bounties completed
                </span>
                <strong className="text-[28px] font-semibold tracking-[-1px] text-[#171a15]">
                  {profile?.bounties_completed ?? 0}
                </strong>
                <small className="text-[11px] text-[#8a8e85]">
                  Recorded on this wallet&apos;s profile
                </small>
              </article>
              <article className="flex flex-col gap-1.5 border border-line bg-white p-5">
                <span className="text-[11px] text-muted">Earned</span>
                <strong className="text-[28px] font-semibold tracking-[-1px] text-[#171a15]">
                  {(
                    Number(profile?.total_earned_lamports ?? 0) / 1_000_000_000
                  ).toLocaleString("en-US", { maximumFractionDigits: 4 })}{" "}
                  <em className="not-italic text-sm text-[#548f3c]">SOL</em>
                </strong>
                <small className="text-[11px] text-[#8a8e85]">
                  Released from escrow
                </small>
              </article>
              <article className="flex flex-col gap-1.5 border border-line bg-white p-5">
                <span className="text-[11px] text-muted">
                  Reviews &amp; arbitrations
                </span>
                <strong className="text-[28px] font-semibold tracking-[-1px] text-[#171a15]">
                  {(profile?.reviews_completed ?? 0) +
                    (profile?.arbitrations_cast ?? 0)}
                </strong>
                <small className="text-[11px] text-[#8a8e85]">
                  {profile?.reviews_completed ?? 0} reviews ·{" "}
                  {profile?.arbitrations_cast ?? 0} arbitrations
                </small>
              </article>
            </div>
            <section className="flex flex-col items-start gap-4 py-8">
              <div>
                <h2 className="m-0 mt-1 text-xl font-semibold tracking-[-0.5px] text-[#171a15]">
                  Work that speaks for itself
                </h2>
              </div>
              <p className="m-0 max-w-135 text-xs leading-relaxed text-[#646a60]">
                Counts reflect verified Solana Devnet settlements and on-chain
                reputation state for this wallet.
              </p>
              <Link
                href="/bounties"
                className="inline-flex min-h-10.5 items-center gap-2 bg-[#171a15] px-4 text-xs text-white no-underline transition-colors duration-180 hover:bg-[#30372c]"
              >
                Explore open bounties <ArrowUpRight size={15} />
              </Link>
            </section>
          </>
        ) : (
          <section className="flex flex-col items-start gap-3 py-12">
            <span className="grid size-11 place-items-center border border-line bg-soft text-[#3d4538]">
              <CircleUserRound size={24} />
            </span>
            <h2 className="m-0 text-lg font-semibold text-[#171a15]">
              No reputation activity yet
            </h2>
            <p className="m-0 max-w-115 text-xs leading-relaxed text-[#646a60]">
              This wallet&apos;s reputation metrics will appear automatically
              after its first bounty is completed, reviewed, or arbitrated on
              Devnet.
            </p>
            <Link
              href="/bounties"
              className="mt-2 inline-flex min-h-10.5 items-center gap-2 bg-[#171a15] px-4 text-xs text-white no-underline transition-colors duration-180 hover:bg-[#30372c]"
            >
              Explore open bounties <ArrowUpRight size={15} />
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
