"use client";

import SiteHeader from "@/components/site-header";
import { useTranslation } from "@/components/language-provider";
import { PAGE_MAIN } from "@/lib/ui";

export default function ProfileLoading() {
  const { translate: t } = useTranslation();

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />
      <section
        aria-busy="true"
        aria-label={t("common.loadingProfile")}
        className="mx-auto w-full max-w-230 flex-1 py-10 sm:py-12"
      >
        <span className="sr-only">{t("common.loadingProfile")}</span>
        <div className="h-4 w-32 animate-pulse rounded bg-[#eef0ec]" />
        <div className="flex min-h-33 flex-wrap items-center gap-5 border-b border-line py-8">
          <div className="size-16 shrink-0 animate-pulse rounded-full bg-[#e9ece6]" />
          <div className="flex flex-1 flex-col gap-3">
            <div className="h-8 w-48 max-w-full animate-pulse bg-[#e9ece6]" />
            <div className="h-4 w-72 max-w-full animate-pulse bg-[#eef0ec]" />
          </div>
          <div className="size-9 animate-pulse rounded-full bg-[#eef0ec]" />
        </div>
        <div className="grid grid-cols-1 gap-4 border-b border-line py-8 min-[761px]:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <article
              key={item}
              className="flex min-h-39 flex-col gap-3 border border-line bg-white p-5"
            >
              <div className="h-3 w-28 animate-pulse bg-[#eef0ec]" />
              <div className="h-9 w-32 animate-pulse bg-[#e9ece6]" />
              <div className="mt-auto h-3 w-36 animate-pulse bg-[#eef0ec]" />
            </article>
          ))}
        </div>
        <div className="flex min-h-60 flex-col justify-center gap-3 py-8">
          <div className="h-6 w-56 max-w-full animate-pulse bg-[#e9ece6]" />
          <div className="h-4 w-full max-w-115 animate-pulse bg-[#eef0ec]" />
          <div className="h-10 w-40 animate-pulse bg-[#e9ece6]" />
        </div>
      </section>
    </main>
  );
}
