"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { getAuthorName } from "@/utils/site-config";

export function Logo() {
  const pathname = usePathname();
  const label = getAuthorName();

  return (
    <span className="whitespace-nowrap text-[16px] font-bold tracking-[-0.025em] text-[var(--ink-strong)] md:text-[17px]">
      {pathname === "/" ? (
        <span className="cursor-default">{label}</span>
      ) : (
        <Link
          href="/"
          className="rounded-sm py-1 transition-opacity hover:opacity-75"
        >
          {label}
        </Link>
      )}
    </span>
  );
}
