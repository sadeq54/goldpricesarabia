"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { flagAlt } from "@/components/Flag";
import { pick } from "@/lib/i18n-text";

export type LuxOption = { value: string; label: string; hint?: string; /** Small image (e.g. a flag) shown before the label. */ icon?: string };

/** Arabic-tolerant match: ignores case, tashkeel, tatweel and alef/yaa/taa variants. */
function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();
}

/**
 * The site's one dropdown: a plain trigger and a list that can be searched
 * (shown when there are more than 6 options). Type a name, a code or a hint
 * ("ريال", "SAR", "dinar") to filter; arrows and Enter choose.
 */
export function LuxurySelect({
  value,
  onChange,
  options,
  ariaLabel,
  searchPlaceholder,
  triggerId,
}: {
  value: string;
  onChange: (v: string) => void;
  options: LuxOption[];
  ariaLabel?: string;
  searchPlaceholder?: string;
  /** id on the trigger button, so a label elsewhere can open the menu. */
  triggerId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const searchable = options.length > 6;
  const locale = useLocale();
  const placeholder = searchPlaceholder ?? pick(locale, { en: "Search…", ar: "ابحث…", tr: "Ara…", hi: "खोजें…" });

  const filtered = useMemo(() => {
    const q = norm(query);
    if (!q) return options;
    return options.filter((o) => norm(`${o.label} ${o.hint ?? ""} ${o.value}`).includes(q));
  }, [options, query]);

  const close = (refocus = true) => {
    setOpen(false);
    setQuery("");
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (v: string) => {
    onChange(v);
    close();
  };

  useEffect(() => {
    if (!open) return;
    // Start on the current value; the search box takes focus when there is one.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHighlight(Math.max(0, options.findIndex((o) => o.value === value)));
    if (searchable) inputRef.current?.focus();
    function handlePointer(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) close(false);
    }
    document.addEventListener("mousedown", handlePointer);
    return () => document.removeEventListener("mousedown", handlePointer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    // Keep the highlighted option in view while arrowing through a long list.
    const el = listRef.current?.querySelector<HTMLElement>(`[data-i="${highlight}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const opt = filtered[highlight];
      if (opt) choose(opt.value);
    } else if (e.key === "Tab") {
      close(false);
    }
  }

  const current = options.find((o) => o.value === value);

  return (
    <div ref={containerRef} className="lux-select">
      <button
        ref={buttonRef}
        id={triggerId}
        type="button"
        className="lux-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onKeyDown={onKeyDown}
        onClick={() => (open ? close(false) : setOpen(true))}
      >
        <span className="lux-current">
          {current?.icon ? <img src={current.icon} alt={flagAlt(locale, current.label)} width={18} height={12} className="lux-icon" /> : null}
          {current?.label ?? value}
        </span>
        <ChevronDown size={14} className={"lux-chev " + (open ? "lux-chev-open" : "")} aria-hidden />
      </button>
      {open && (
        <div className="lux-popover">
          {searchable ? (
            <label className="lux-search">
              <Search size={14} aria-hidden />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlight(0);
                }}
                placeholder={placeholder}
                aria-label={placeholder}
                aria-controls={listboxId}
                autoComplete="off"
                spellCheck={false}
                onKeyDown={onKeyDown}
              />
            </label>
          ) : null}
          <ul id={listboxId} ref={listRef} className="lux-list" role="listbox" aria-label={ariaLabel}>
            {filtered.length === 0 ? <li className="lux-empty">—</li> : null}
            {filtered.map((o, i) => {
              const selected = o.value === value;
              return (
                // Keys are handled on the trigger and the search box (focus stays
                // there), so the option itself needs no key handler.
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                <li
                  key={o.value}
                  data-i={i}
                  role="option"
                  aria-selected={selected}
                  className={"lux-option" + (i === highlight ? " lux-option-active" : "") + (selected ? " lux-option-selected" : "")}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={(e) => {
                    // Inside a <label> the click would also press the trigger and
                    // reopen the menu that choosing an option has just closed.
                    e.preventDefault();
                    choose(o.value);
                  }}
                >
                  <span className="lux-option-text">
                    <span className="lux-option-label">
                      {o.icon ? <img src={o.icon} alt={flagAlt(locale, o.label)} width={18} height={12} loading="lazy" className="lux-icon" /> : null}
                      {o.label}
                    </span>
                    {o.hint ? <span className="lux-hint">{o.hint}</span> : null}
                  </span>
                  {selected ? <Check size={14} className="lux-check" aria-hidden /> : null}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
