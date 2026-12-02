"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { LuxuryNumberInput } from "@/components/LuxuryNumberInput";
import { LuxurySelect } from "@/components/LuxurySelect";
import { localeMeta } from "@/i18n/routing";
import { ALL_CURRENCIES } from "@/lib/countries";
import type { CalculatorQuote } from "@/lib/calculator-quote";
import type { FxRates } from "@/lib/fx";
import { useNewerQuote } from "@/lib/live-quote";


const KARATS = [
  { key: "24K", field: "price_gram_24k" as const },
  { key: "22K", field: "price_gram_22k" as const },
  { key: "21K", field: "price_gram_21k" as const },
  { key: "18K", field: "price_gram_18k" as const },
  { key: "14K", field: "price_gram_14k" as const },
];

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CNY: "¥",
  JOD: "JD",
  SAR: "SR",
  AED: "AED",
  EGP: "EGP",
};

const UNITS = [
  { id: "g", factor: 1 },
  { id: "oz", factor: 31.1034768 },
  { id: "kg", factor: 1000 },
] as const;

type Spot = CalculatorQuote;

export function Calculator({
  spot,
  fx,
  defaultCurrency = "USD",
  defaultKarat = "price_gram_24k",
}: {
  spot: Spot;
  fx: FxRates;
  defaultCurrency?: string;
  defaultKarat?: typeof KARATS[number]["field"];
}) {
  const t = useTranslations("Calculator");
  const intl = localeMeta(useLocale()).intl;
  const [karatField, setKaratField] = useState<typeof KARATS[number]["field"]>(defaultKarat);
  const [unit, setUnit] = useState<typeof UNITS[number]["id"]>("g");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [qty, setQty] = useState(10);

  const live = useNewerQuote("XAU", spot.ts);
  const ratio = live && spot.price > 0 ? live.price / spot.price : 1;

  const result = useMemo(() => {
    // The page's own quote (same number as its tables), not the live PAXG
    // stream: one price per page. A newer quote moves both by the same ratio.
    const perGramUsd = (spot[karatField] ?? 0) * ratio;
    const factor = UNITS.find((u) => u.id === unit)?.factor ?? 1;
    const grams = qty * factor;
    const usd = grams * perGramUsd;
    const rate = fx[currency as keyof FxRates] as number | undefined;
    const fxRate = typeof rate === "number" ? rate : 1;
    return { usd, value: usd * fxRate, perGramUsd, grams };
  }, [karatField, unit, currency, qty, spot, fx, ratio]);

  const symbol = CURRENCY_SYMBOLS[currency] ?? `${currency}`;
  const currencyOptions = ["USD", ...ALL_CURRENCIES.filter((c) => c !== "USD")].sort();

  return (
    <section
      aria-labelledby="calc-heading"
      className="border-t border-[var(--color-border)] pt-6"
    >
      <h2 id="calc-heading" className="text-xl font-semibold text-[var(--color-text)]">
        {t("heading")}
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">{t("subtitle")}</p>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <Field label={t("qty")}>
          <LuxuryNumberInput
            value={qty}
            onChange={setQty}
            step={unit === "g" ? 1 : unit === "kg" ? 0.1 : 0.5}
            min={0}
            ariaLabel={t("qty")}
            suffix={t(`units.${unit}` as "units.g")}
          />
        </Field>

        <Field label={t("unit")}>
          <Select
            value={unit}
            onChange={(v) => setUnit(v as typeof unit)}
            options={UNITS.map((u) => ({ value: u.id, label: t(`units.${u.id}` as "units.g") }))}
          />
        </Field>

        <Field label={t("karat")}>
          <Select
            value={karatField}
            onChange={(v) => setKaratField(v as typeof karatField)}
            options={KARATS.map((k) => ({
              value: k.field,
              label: t(`karatLabels.${k.key}` as "karatLabels.24K"),
            }))}
          />
        </Field>

        <Field label={t("currency")}>
          <Select
            value={currency}
            onChange={setCurrency}
            options={currencyOptions.map((c) => ({ value: c, label: c }))}
          />
        </Field>
      </div>

      <div className="mt-5 border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
        <div className="text-[12px] text-[var(--color-text-dim)]">
          {t("estimated")}
        </div>
        <div className="mt-1 font-mono text-3xl font-bold text-[var(--color-gold)]">
          {symbol}{" "}
          {result.value.toLocaleString(intl, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="mt-1 text-xs text-[var(--color-text-muted)]">
          {t("breakdown", {
            grams: result.grams.toFixed(2),
            perG: result.perGramUsd.toFixed(4),
            usd: result.usd.toFixed(2),
          })}
        </div>
      </div>
    </section>
  );
}

/** Not a <label>: it would pass a click on the caption or the unit to the first button inside (the minus). */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <span aria-hidden className="mb-1 block text-[12px] font-medium text-[var(--color-text-dim)]">
        {label}
      </span>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return <LuxurySelect value={value} onChange={onChange} options={options} />;
}
