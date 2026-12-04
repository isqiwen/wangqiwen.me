"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLinkItem = {
  label: string;
  href: string;
};

export function NavLinks({ items }: { items: NavLinkItem[] }) {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Primary navigation"
      className="order-2 flex items-center gap-1 text-[13px] text-[var(--ink-muted)] md:order-none md:gap-2 md:justify-self-start"
    >
      {items.map(item => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex items-center rounded-full px-2 py-1 transition-colors md:border md:px-3.5 md:py-1.5 ${
              isActive
                ? "font-medium text-[var(--ink-strong)] md:border-[var(--rule)] md:bg-[var(--surface)] md:text-[var(--ink-strong)]"
                : "hover:text-[var(--ink-strong)] md:border-[var(--pill-border)] md:bg-[var(--pill-bg)] md:text-[var(--ink-muted)] md:hover:border-[var(--rule)] md:hover:text-[var(--ink-strong)]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
