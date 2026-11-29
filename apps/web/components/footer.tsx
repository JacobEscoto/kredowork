"use client";

import Link from "next/link";
import Brand from "@/components/brand";
import { useTranslation } from "@/components/language-provider";

/**
 * Navigation link rendered inside the footer.
 */
export type FooterLink = {
  href: string;
  /** Translation key (e.g. "nav.about"). */
  labelKey: string;
};

export type FooterProps = {
  /** Footer navigation links (rendered inside <nav>). */
  links?: FooterLink[];
  /** Additional nodes rendered alongside the brand (texts, spans, etc.). */
  content?: React.ReactNode;
  /** Optional id for the <footer> element. */
  id?: string;
  /** Additional Tailwind classes applied on top of the base structure. */
  className?: string;
};

/**
 * Centralized KredoWork footer.
 *
 * Concentrates in one place the repeated structure of all footers
 * (brand, aria-label, responsive behavior and links) so each page
 * only has to pass its own content and style classes.
 *
 * Supports the languages configured in `lib/translations` (`en`, `es`, `fr`)
 * through the language context.
 */
export default function Footer({
  links,
  content,
  id,
  className,
}: FooterProps) {
  const { translate: t } = useTranslation();

  return (
    <footer
      id={id}
      className={[
        "flex items-center justify-between gap-5 py-4 text-xs text-[#6b7066]",
        "max-[760px]:flex-wrap max-[760px]:gap-3 max-[460px]:items-start max-[460px]:gap-3.5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={t("common.footerNavAria")}
    >
      <Brand compact variant="footer" />
      {links ? (
        <nav
          className="flex items-center gap-[clamp(16px,3vw,28px)] max-[460px]:ml-6.75 max-[460px]:w-full max-[460px]:gap-5 [&_a]:text-[11px] [&_a]:text-[#71766e] [&_a]:no-underline [&_a:hover]:text-[#171a15]"
        >
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>
      ) : (
        <div className="flex items-center gap-3">{content}</div>
      )}
    </footer>
  );
}
