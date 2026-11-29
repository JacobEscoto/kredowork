"use client";

import Link from "next/link";
import Brand from "@/components/brand";
import { useTranslation } from "@/components/language-provider";

/**
 * Enlace de navegación que se renderiza dentro del pie de página.
 */
export type FooterLink = {
  href: string;
  /** Clave de traducción (p. ej. "nav.about"). */
  labelKey: string;
};

export type FooterProps = {
  /** Enlaces de navegación del pie de página (se renderizan dentro de <nav>). */
  links?: FooterLink[];
  /** Nodos adicionales renderizados junto a la marca (textos, spans, etc.). */
  content?: React.ReactNode;
  /** Identificador opcional del elemento <footer>. */
  id?: string;
  /** Clases de Tailwind adicionales aplicadas sobre la estructura base. */
  className?: string;
};

/**
 * Pie de página centralizado de KredoWork.
 *
 * Concentra en un solo lugar la estructura repetida de todos los footers
 * (marca, aria-label, comportamiento responsivo y enlaces) para que cada
 * página solo tenga que pasarle su propio contenido y clases de estilo.
 *
 * Soporta los idiomas configurados en `lib/translations` (`en`, `es`, `fr`)
 * a través del contexto de idioma.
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
