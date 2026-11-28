"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Brand from "@/components/brand";
import { useTranslation } from "@/components/language-provider";
import SiteHeader from "@/components/site-header";
import { PAGE_MAIN } from "@/lib/ui";

export default function NotFoundView() {
  const { translate: t } = useTranslation();

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />

      <section className="mx-auto w-full max-w-170 flex-1 flex-col items-start justify-center py-12 sm:py-18">
        <h1 className="m-0 text-[#171a15] text-[clamp(48px,6.5vw,76px)] leading-[0.98] tracking-[-4px] font-semibold max-[460px]:text-[46px] max-[460px]:tracking-[-2.8px]">
          {t("notFound.titleLine1")}
          <br />
          {t("notFound.titleLine2")}
        </h1>

        <p className="mt-5 mb-8 max-w-115 text-[#676c63] text-[13px] leading-[1.75]">
          {t("notFound.description")}
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href="/bounties"
            className="inline-flex items-center justify-center gap-2 no-underline min-h-11 px-4.5 rounded-md bg-[#171a15] text-white text-xs font-medium transition-colors duration-180 hover:bg-[#30372c]"
          >
            {t("notFound.exploreTasks")}
            <ArrowUpRight size={14} />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 no-underline min-h-11 px-4.5 rounded-md border border-line bg-white text-[#171a15] text-xs font-medium transition-colors duration-180 hover:bg-[#f6f8f4]"
          >
            <ArrowLeft size={14} />
            {t("notFound.backHome")}
          </Link>
        </div>
      </section>

      <footer className="flex items-center justify-between gap-5 py-4.25 border-t border-line text-[#858a80] text-[9px] max-[760px]:flex-wrap max-[760px]:[&>span]:w-full">
        <Brand compact variant="footer" />
        <span>{t("common.builtForMaintainers")}</span>
      </footer>
    </main>
  );
}
