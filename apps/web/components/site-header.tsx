"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import AuthNav from "@/components/auth-nav";
import Brand from "@/components/brand";
import { LanguageDropdown } from "@/components/language-dropdown";
import { useTranslation } from "@/components/language-provider";

const MAIN_LINKS = [
  { href: "/bounties", labelKey: "nav.bounties" },
  { href: "/workspaces/new", labelKey: "nav.workspaces" },
  { href: "/about", labelKey: "nav.about" },
];
const CREATE_LINKS = [{ href: "/bounties/new", labelKey: "nav.newBounty" }];

function isActive(pathname: string, href: string) {
  if (href === "/bounties") {
    return (
      pathname === "/bounties" ||
      (pathname.startsWith("/bounties/") && pathname !== "/bounties/new")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type SiteHeaderProps = {
  actions?: ReactNode;
  connectedWalletAddress?: string | null;
  accountWalletVerified?: boolean;
};

export default function SiteHeader({
  actions,
  connectedWalletAddress,
  accountWalletVerified = false,
}: SiteHeaderProps) {
  const { translate: t } = useTranslation();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  return (
    <header className="relative z-30 flex h-16 items-center gap-6 border-b border-line lg:h-19.5 lg:gap-14">
      <Brand />

      <nav
        className="hidden h-full items-center gap-6 md:flex lg:gap-8"
        aria-label={t("common.navAria")}
      >
        {MAIN_LINKS.map(({ href, labelKey }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-full items-center text-sm no-underline transition-colors ${
                active
                  ? "font-semibold text-[#161812] after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-lime after:content-['']"
                  : "text-[#5f645b] hover:text-[#161812]"
              }`}
            >
              {t(labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-3 md:flex">
          {actions}
          <AuthNav />
          <LanguageDropdown />
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-site-nav"
          aria-label={open ? t("common.closeMenu") : t("common.openMenu")}
          className="grid size-11 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-lime md:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-site-nav"
          className="absolute inset-x-0 top-full z-20 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-white p-3 shadow-[0_16px_30px_#11130f10] md:hidden"
          aria-label={t("common.navAria")}
        >
          <div className="flex flex-col gap-1">
            {[...MAIN_LINKS, ...CREATE_LINKS].map(({ href, labelKey }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center border-l-2 px-3 text-sm no-underline transition-colors hover:bg-[#f7f8f5] ${
                    active
                      ? "border-lime font-semibold text-[#161812]"
                      : "border-transparent text-[#5f645b]"
                  }`}
                >
                  {t(labelKey)}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex flex-col gap-3 border-t border-line pt-3">
            <AuthNav
              variant="menu"
              connectedWalletAddress={connectedWalletAddress}
              accountWalletVerified={accountWalletVerified}
            />
            {actions && <div className="border-t border-line pt-3">{actions}</div>}
            <div className="flex justify-end">
              <LanguageDropdown />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
