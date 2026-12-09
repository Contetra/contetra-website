import { Lock } from "lucide-react";

/** Shared card treatment for masked blogs: brand sky-blue tint + border. */
export const LOCKED_CARD_CLASS =
  "border-[#9FD6FA] bg-gradient-to-br from-[#EAF6FE] to-[#D3ECFC] dark:border-[#56B9F7]/35 dark:from-[#56B9F7]/15 dark:to-[#56B9F7]/5";

export const LockedRibbon = () => (
  <span className="absolute right-0 top-0 z-20 flex items-center gap-1.5 rounded-bl-xl bg-gradient-to-r from-[#1E88D6] to-[#56B9F7] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white shadow-md">
    <Lock size={12} className="text-white" />
    Locked
  </span>
);
