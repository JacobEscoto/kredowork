"use client";

import SiteHeader from "@/components/site-header";
import { useTranslation } from "@/components/language-provider";
import { PAGE_MAIN } from "@/lib/ui";

export default function BountiesLoading() {
  const { translate: t } = useTranslation();

  return (
    <main className={PAGE_MAIN}>
      <SiteHeader />
      <section className="flex flex-1 flex-col py-10 sm:py-12" aria-busy="true">
        <span className="sr-only">{t("common.loadingTasks")}</span>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="h-9 w-56 animate-pulse bg-[#e9ece6]" />
          <div className="h-11 w-36 animate-pulse rounded-md bg-[#e9ece6]" />
        </div>
        <div className="mt-6 h-14 w-full animate-pulse rounded-lg bg-[#eef0ec]" />
        <div className="mt-5 flex gap-5 overflow-hidden border-b border-line py-3">
          {[0, 1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-5 w-20 shrink-0 animate-pulse rounded bg-[#eef0ec]"
            />
          ))}
        </div>
        <div className="mt-4 flex flex-col border-t border-line">
          {[0, 1, 2, 3].map((item) => (
            <article
              key={item}
              className="grid min-h-47 grid-cols-1 content-center gap-4 border-b border-line px-2 py-5 lg:min-h-37 lg:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_minmax(0,1fr)_1.5rem] lg:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="size-10 shrink-0 animate-pulse rounded-md bg-[#e9ece6]" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="h-5 w-24 animate-pulse rounded-full bg-[#eef0ec]" />
                  <div className="h-5 w-3/4 animate-pulse bg-[#e9ece6]" />
                  <div className="h-3 w-full max-w-96 animate-pulse bg-[#eef0ec]" />
                  <div className="h-3 w-28 animate-pulse bg-[#eef0ec]" />
                </div>
              </div>
              {[0, 1, 2, 3].map((column) => (
                <div key={column} className="flex flex-col gap-2">
                  <div className="h-4 w-20 animate-pulse bg-[#e9ece6]" />
                  <div className="h-3 w-28 max-w-full animate-pulse bg-[#eef0ec]" />
                </div>
              ))}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
