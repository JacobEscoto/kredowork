"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserRound, Wallet } from "lucide-react";
import { useTranslation } from "@/components/language-provider";
import { supabaseBrowser } from "@/lib/supabase/client";

type NavUser = {
  avatarUrl: string | null;
  name: string | null;
  walletAddress: string | null;
};

type AuthNavProps = {
  variant?: "header" | "menu";
  connectedWalletAddress?: string | null;
  accountWalletVerified?: boolean;
};

function toNavUser(
  user: {
    user_metadata?: Record<string, unknown>;
  } | null,
): NavUser | null {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const avatar = typeof meta.avatar_url === "string" ? meta.avatar_url : null;
  const walletAddr =
    typeof meta.wallet_address === "string" ? meta.wallet_address : null;
  const name =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.user_name === "string"
        ? meta.user_name
        : walletAddr
          ? `${walletAddr.slice(0, 4)}…${walletAddr.slice(-4)}`
          : null;
  return { avatarUrl: avatar, name, walletAddress: walletAddr };
}

export default function AuthNav({
  variant = "header",
  connectedWalletAddress,
  accountWalletVerified = false,
}: AuthNavProps) {
  const { translate: t } = useTranslation();
  const [user, setUser] = useState<NavUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    supabaseBrowser.auth.getSession().then(({ data }) => {
      if (!active) return;
      setUser(toNavUser(data.session?.user ?? null));
      setReady(true);
    });

    const { data: sub } = supabaseBrowser.auth.onAuthStateChange(
      (_event, session) => {
        setUser(toNavUser(session?.user ?? null));
        setReady(true);
      },
    );

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!ready) {
    return variant === "menu" ? (
      <div className="flex flex-col gap-3" aria-hidden="true">
        <div className="h-12 animate-pulse rounded-md bg-soft" />
        <div className="h-14 animate-pulse rounded-md bg-soft" />
      </div>
    ) : (
      <span
        className="inline-block h-9 w-9 mx-2.5 rounded-full shrink-0"
        aria-hidden
      />
    );
  }

  if (variant === "menu") {
    const walletAddress = connectedWalletAddress ?? user?.walletAddress ?? null;
    const walletStatus = connectedWalletAddress
      ? t("wallet.connected")
      : accountWalletVerified || user?.walletAddress
        ? t("wallet.verifiedOnAccount")
        : t("wallet.notConnected");

    return (
      <div className="flex flex-col gap-2">
        <Link
          href={user ? "/account" : "/register"}
          className="flex min-h-12 items-center gap-3 rounded-md border border-line bg-white px-3 text-sm text-foreground no-underline transition-colors hover:bg-soft focus-visible:outline-2 focus-visible:outline-lime"
        >
          <UserRound size={18} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-medium">
            {user ? t("nav.account") : t("nav.accountAccess")}
          </span>
          {user?.name && (
            <span className="max-w-40 truncate text-xs text-muted">
              {user.name}
            </span>
          )}
        </Link>
        <div
          className="flex min-h-14 items-center gap-3 rounded-md border border-line bg-soft px-3"
          role="status"
        >
          <Wallet size={17} className="shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="m-0 text-xs text-muted">
              {t("wallet.connectionStatus")}
            </p>
            <p className="m-0 truncate text-sm font-medium text-foreground">
              {walletStatus}
              {walletAddress && (
                <span className="ml-2 font-mono tabular-nums text-xs text-muted">
                  {walletAddress.slice(0, 4)}…{walletAddress.slice(-4)}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Link
        className="inline-flex items-center justify-center min-h-9 px-3 rounded-md border border-[#171a15] bg-[#171a15] text-white no-underline text-[11px] font-semibold whitespace-nowrap transition-colors duration-180 hover:border-[#30372c] hover:bg-[#30372c] focus-visible:outline-2 focus-visible:outline-lime focus-visible:outline-offset-3 max-[760px]:min-h-8.5 max-[760px]:px-2.5 max-[760px]:text-[10px]"
        href="/register"
      >
        {t("nav.accountAccess")}
      </Link>
    );
  }

  return (
    <Link
      className="inline-flex items-center justify-center w-9 h-9 mx-2.5 rounded-full overflow-hidden border border-[#e6e9e3] bg-[#f8f9f7] text-[#3d4538] shrink-0 no-underline transition-all duration-180 hover:border-[#30372c] hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)] focus-visible:outline-2 focus-visible:outline-lime focus-visible:outline-offset-2"
      href="/account"
      aria-label={user.name ?? t("nav.profile")}
      title={user.name ?? t("nav.profile")}
    >
      {user.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatarUrl}
          alt=""
          referrerPolicy="no-referrer"
          width={36}
          height={36}
          className="w-full h-full object-cover rounded-full block"
        />
      ) : (
        <UserRound size={18} aria-hidden="true" />
      )}
    </Link>
  );
}
