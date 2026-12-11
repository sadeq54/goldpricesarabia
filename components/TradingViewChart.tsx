"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "next-intl";

import { currencyForCC } from "@/lib/countries";
import { pick } from "@/lib/i18n-text";

declare global {
  interface Window {
    TradingView?: {
      widget: new (config: Record<string, unknown>) => unknown;
    };
  }
}

type Interval = "1" | "5" | "15" | "30" | "60" | "240" | "D" | "W" | "M";

type Props = {
  symbol?: string;
  currency?: string;
  interval?: Interval;
  height?: number;
  watchlist?: string[];
  className?: string;
};

const DIRECT_XAU: Record<string, string> = {
  USD: "TVC:GOLD",
  EUR: "FX_IDC:XAUEUR",
  GBP: "FX_IDC:XAUGBP",
  JPY: "FX_IDC:XAUJPY",
  AUD: "FX_IDC:XAUAUD",
  CAD: "FX_IDC:XAUCAD",
  CHF: "FX_IDC:XAUCHF",
  HKD: "FX_IDC:XAUHKD",
  SGD: "FX_IDC:XAUSGD",
  CNY: "FX_IDC:XAUCNY",
  INR: "FX_IDC:XAUINR",
  THB: "FX_IDC:XAUTHB",
};

/**
 * TradingView widget UI locale. Supported codes (tv.js `locale` param):
 * ar_AE, en, in (English, India), fr, tr, de_DE, es, it, ja, ru, zh_CN, … —
 * there is no Hindi UI: Hindi pages get "in" (Indian dates and numbers) and
 * the button says the chart is in English.
 */
const TV_LOCALE: Record<string, string> = {
  ar: "ar_AE",
  en: "en",
  fr: "fr",
  tr: "tr",
  ur: "en",
  hi: "in",
};

function symbolForCurrency(currency: string): string {
  const cc = currency.toUpperCase();
  if (DIRECT_XAU[cc]) return DIRECT_XAU[cc];
  return `(OANDA:XAUUSD)*(FX_IDC:USD${cc})`;
}

const DEFAULT_WATCHLIST = ["TVC:GOLD", "TVC:SILVER", "TVC:PLATINUM", "TVC:PALLADIUM", "FX:EURUSD"];

let scriptPromise: Promise<void> | null = null;
function loadTV(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.TradingView) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/tv.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("tv.js failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Preconnect to the hosts the widget needs (script, frame, frame assets), once. */
function warmTradingView() {
  for (const href of ["https://s3.tradingview.com", "https://s.tradingview.com", "https://www.tradingview-widget.com"]) {
    if (document.head.querySelector(`link[rel="preconnect"][href="${href}"]`)) continue;
    const l = document.createElement("link");
    l.rel = "preconnect";
    l.href = href;
    document.head.appendChild(l);
  }
}

function readCountryCookie(): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.split("; ").find((r) => r.startsWith("gpa-country="));
  return m ? decodeURIComponent(m.substring("gpa-country=".length)) : null;
}

function writeCountryCookie(cc: string) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + 90 * 86400_000).toUTCString();
  document.cookie = `gpa-country=${encodeURIComponent(cc)}; expires=${expires}; path=/; samesite=lax`;
}

let detectInflight: Promise<string | null> | null = null;
async function detectCountryOnce(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.search).get("geo");
  if (q) return q.toUpperCase();
  if (detectInflight) return detectInflight;
  detectInflight = (async () => {
    const endpoints = ["https://ipapi.co/json/", "https://ipwho.is/", "https://api.country.is/"];
    for (const url of endpoints) {
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) continue;
        const data = (await r.json()) as Record<string, unknown>;
        const code =
          (data.country_code as string | undefined) ||
          (data.country as string | undefined) ||
          (data.countryCode as string | undefined);
        if (code && typeof code === "string" && code.length === 2) return code.toUpperCase();
      } catch {
        // try next
      }
    }
    return null;
  })();
  return detectInflight;
}

function readTheme(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  const t = document.documentElement.dataset.theme;
  if (t === "light" || t === "dark") return t;
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function clearChildren(node: HTMLElement) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/**
 * TradingView's advanced chart.
 *
 * It opens by itself once the page has loaded and the box is on screen or
 * close to it (owner's request, 2026-12-11);
 * the button opens it at once. Mounting it with the page cost ~1.8 MB and
 * ~0.8 s of phone CPU (PageSpeed, 2026-10-15), so it still waits until the
 * page has painted and the first price is on screen. The box keeps the
 * chart's height while it waits, so nothing below it jumps when it opens.
 */
export function TradingViewChart({
  symbol,
  currency,
  interval = "D",
  height = 560,
  watchlist = DEFAULT_WATCHLIST,
  className,
}: Props) {
  const [active, setActive] = useState(false);
  const [autoCurrency, setAutoCurrency] = useState<string | null>(null);
  /** The waiting box (before the chart loads); watched for coming on screen. */
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Opens by itself once three things hold: the page's own fonts are in (a
    // font arriving after the chart began loading repainted the title late,
    // a late Largest Contentful Paint); the box is on screen or within 400 px
    // of it (on phones it sits far below the first screen: loading its 2.9 MB
    // for readers who never scroll there cost phone Lighthouse 10-14 points,
    // 2026-12-11); and the page has loaded and the browser is idle, or 1.5 s
    // have passed since then. Connections are warmed first.
    let idle: number | undefined;
    let cap: number | undefined;
    let stopped = false;
    let near: IntersectionObserver | undefined;
    const go = () => setActive(true);
    const whenNear = (run: () => void) => {
      const el = boxRef.current;
      if (!el || typeof IntersectionObserver !== "function") return run();
      near = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          near?.disconnect();
          run();
        },
        { rootMargin: "0px 0px 400px 0px" },
      );
      near.observe(el);
    };
    const onLoad = () => {
      idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(go, { timeout: 800 }) : window.setTimeout(go, 200);
    };
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (stopped) return;
      whenNear(() => {
        if (stopped) return;
        warmTradingView();
        cap = window.setTimeout(go, 1500);
        if (document.readyState === "complete") onLoad();
        else window.addEventListener("load", onLoad, { once: true });
      });
    });
    return () => {
      stopped = true;
      near?.disconnect();
      window.clearTimeout(cap);
      window.removeEventListener("load", onLoad);
      if (idle !== undefined) {
        if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
        window.clearTimeout(idle);
      }
    };
  }, []);

  useEffect(() => {
    if (!active || currency || symbol) return;
    let cancelled = false;
    const cached = readCountryCookie();
    if (cached) {
      const ccy = currencyForCC(cached);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (ccy) setAutoCurrency(ccy);
      return;
    }
    detectCountryOnce().then((cc) => {
      if (cancelled || !cc) return;
      writeCountryCookie(cc);
      const ccy = currencyForCC(cc);
      if (ccy) setAutoCurrency(ccy);
    });
    return () => {
      cancelled = true;
    };
  }, [active, currency, symbol]);

  const effectiveCurrency = currency ?? autoCurrency ?? undefined;
  const resolvedSymbol =
    symbol ?? (effectiveCurrency ? symbolForCurrency(effectiveCurrency) : "TVC:GOLD");
  const locale = useLocale();
  const unavailable = pick(locale, { en: "Chart unavailable", ar: "الرسم البياني غير متاح الآن", tr: "Grafik şu an kullanılamıyor", hi: "चार्ट अभी उपलब्ध नहीं है" });
  const ref = useRef<HTMLDivElement>(null);
  const idSuffix = useId().replace(/[^a-zA-Z0-9]/g, "");
  const containerId = useRef(`tv_${idSuffix}`);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    if (!active) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(readTheme());
    const obs = new MutationObserver(() => setTheme(readTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => obs.disconnect();
  }, [active]);

  useEffect(() => {
    let cancelled = false;
    const node = ref.current;
    if (!active || !node) return;

    loadTV()
      .then(() => {
        if (cancelled || !node || !window.TradingView) return;
        clearChildren(node);
        const narrow = node.clientWidth < 700;
        const inner = document.createElement("div");
        inner.id = containerId.current;
        inner.style.height = "100%";
        inner.style.width = "100%";
        node.appendChild(inner);
        new window.TradingView.widget({
          autosize: true,
          symbol: resolvedSymbol,
          interval,
          timezone: "Etc/UTC",
          theme,
          style: "1",
          locale: TV_LOCALE[locale] ?? "en",
          toolbar_bg: theme === "dark" ? "#0b0a08" : "#f7f5ef",
          enable_publishing: false,
          allow_symbol_change: true,
          container_id: containerId.current,
          hide_side_toolbar: narrow,
          withdateranges: true,
          details: !narrow,
          hotlist: false,
          calendar: false,
          ...(narrow ? {} : { watchlist }),
          studies: [],
          support_host: "https://www.tradingview.com",
        });
      })
      .catch(() => {
        if (cancelled || !node) return;
        clearChildren(node);
        const msg = document.createElement("div");
        msg.style.cssText = "display:flex;align-items:center;justify-content:center;height:100%;color:#888;font-size:14px";
        msg.textContent = unavailable;
        node.appendChild(msg);
      });

    return () => {
      cancelled = true;
    };
  }, [active, resolvedSymbol, interval, theme, locale, watchlist, unavailable]);

  const frame =
    className ??
    "tradingview-widget-container w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-bg-card)]";

  if (!active) {
    return (
      <div ref={boxRef} className={frame} style={{ height }}>
        <button
          type="button"
          onClick={() => setActive(true)}
          className="flex h-full w-full flex-col items-center justify-start gap-1 px-6 pb-8 pt-6 text-center transition-colors hover:bg-[var(--color-gold)]/5"
        >
          <span className="text-sm font-semibold text-[var(--color-gold)]">
            {pick(locale, {
              en: "Open the traders' chart (TradingView)",
              ar: "افتح شارت المتداولين (TradingView)",
              tr: "Yatırımcı grafiğini aç (TradingView)",
              hi: "ट्रेडर्स चार्ट खोलें (TradingView, अंग्रेज़ी में)",
            })}
          </span>
          <span className="text-xs text-[var(--color-text-dim)]">
            {pick(locale, {
              en: "Candles, indicators, timeframes and other markets",
              ar: "شموع ومؤشرات وأطر زمنية وأسواق أخرى",
              tr: "Mumlar, göstergeler, zaman aralıkları ve diğer piyasalar",
              hi: "कैंडल, इंडिकेटर, टाइमफ़्रेम और दूसरे बाज़ार",
            })}
          </span>
        </button>
      </div>
    );
  }

  return <div ref={ref} dir="ltr" className={frame} style={{ height }} />;
}
