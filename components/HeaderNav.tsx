"use client";

import { Link, usePathname } from "@/i18n/navigation";

export type NavLink = { href: string; label: string };

/**
 * Desktop header links with the current section marked (gold underline,
 * aria-current), so the reader always sees where they are. Client-side so the
 * server header stays static (reading the request path there made every page
 * dynamic).
 */
export function HeaderNav({ links, karats, label, karatWord }: { links: NavLink[]; karats: NavLink[]; label: string; karatWord?: string }) {
  const path = usePathname();
  const isActive = (href: string) => path === href || path.startsWith(`${href}/`);
  // Karat links win over the section link on karat pages (e.g. /saudi-arabia/gold-price/21k).
  const karatActive = karats.find((k) => path === k.href || path.endsWith(k.href.replace(/^\/[^/]+(?=\/gold-price)/, "")));
  const base = "border-b-2 py-1 transition-colors";
  const on = "border-[var(--color-gold)] font-semibold text-[var(--color-text)]";
  const off = "border-transparent hover:text-[var(--color-text)]";

  return (
    <nav className="hidden items-center gap-5 whitespace-nowrap text-sm text-[var(--color-text-muted)] lg:flex" aria-label={label}>
      {links.map((l) => {
        const active = !karatActive && isActive(l.href);
        return (
          <Link key={l.href} href={l.href as never} aria-current={active ? "page" : undefined} className={`${base} ${active ? on : off}`}>
            {l.label}
          </Link>
        );
      })}
      <span aria-hidden className="h-4 w-px bg-[var(--color-border-strong)]" />
      {karatWord ? <span className="text-[13px] text-[var(--color-text-dim)]">{karatWord}</span> : null}
      <span className="flex items-center gap-3">
        {karats.map((k) => {
          const active = karatActive?.href === k.href;
          return (
            <Link
              key={k.href}
              href={k.href as never}
              aria-current={active ? "page" : undefined}
              className={`num text-[13px] ${base} ${active ? on : `font-medium ${off}`}`}
            >
              {k.label}
            </Link>
          );
        })}
      </span>
    </nav>
  );
}
