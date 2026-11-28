export const PAGE_MAIN =
  "mx-auto flex min-h-dvh w-full max-w-360 flex-col px-4 sm:px-6 md:px-8 lg:px-[6.25%]";

export const CARD = "border border-[#e6e9e3] bg-white p-4 sm:p-6";

export const INPUT =
  "w-full rounded-md border border-[#cfd5c9] bg-white px-3 text-base text-[#171a15] placeholder:text-[#9aa095] focus:border-[#171a15] focus:outline-none focus:ring-2 focus:ring-lime/40 sm:text-sm";

const BTN =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-sm font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 sm:w-auto";

export const BTN_PRIMARY = `${BTN} bg-[#171a15] text-white hover:bg-[#30372c] focus-visible:outline-[#171a15]`;
export const BTN_OUTLINE = `${BTN} border border-[#cfd5c9] bg-white text-[#171a15] hover:border-[#171a15] hover:bg-[#f1f3ee] focus-visible:outline-lime`;
export const BTN_DANGER = `${BTN} border border-[#d9a69c] bg-white text-[#a24132] hover:bg-[#fdf3f1] focus-visible:outline-[#a24132]`;
