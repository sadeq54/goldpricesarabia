import { StudyLink } from "@/components/StudyLink";
import { pick, withThe } from "@/lib/i18n-text";
import type { LocalKarat, LocalMarket, LocalQuote } from "@/lib/local-market";
import { curName, isTodaysPrice, kLabel, mainKarat, money, quoteWhen, stillCurrentOn } from "@/lib/local-market/present";
import { fmtNum } from "@/lib/seo";

/**
 * The price local shops charge, as a sell / buy board before the live world
 * price. Locals compare our page with the syndicate or market price the other
 * results show (Roya for Jordan), and they look for both numbers and the gap
 * between them. Server-rendered, so crawlers read every figure.
 */
const ORDER: LocalKarat[] = ["24k", "22k", "21k", "18k", "14k"];

function Board({ locale, m, k, estimate }: { locale: string; m: LocalMarket; k: LocalKarat; estimate: boolean }) {
  const p = m.prices[k]!;
  const cur = curName(locale, m);
  const cell = "flex flex-col gap-1 bg-[var(--color-bg-card)] p-4";
  const label = "text-[13px] font-semibold text-[var(--color-text)]";
  const sub = "text-[12px] text-[var(--color-text-dim)]";
  const big = "num text-[30px] font-semibold leading-tight text-[var(--color-text)] sm:text-[34px]";
  return (
    <div>
      {m.label ? <p className="mb-1.5 text-[13px] font-semibold text-[var(--color-text-muted)]">{pick(locale, m.label)}</p> : null}
      <div className={`grid gap-px border border-[var(--color-border)] bg-[var(--color-border)] ${p.buy !== undefined ? "grid-cols-2" : "grid-cols-1"}`}>
        <div className={cell}>
          <span className={label}>
            {p.buy !== undefined
              ? pick(locale, { en: "Selling price", ar: "سعر البيع", tr: "Satış fiyatı", hi: "बिक्री भाव" })
              : estimate
                ? pick(locale, { en: "Market price (estimate)", ar: "سعر السوق (تقديري)", tr: "Piyasa fiyatı (tahmini)", hi: "बाज़ार भाव (अनुमान)" })
                : pick(locale, { en: "Shop price", ar: "سعر المحلات", tr: "Kuyumcu fiyatı", hi: "दुकान भाव" })}
            {" · "}
            {kLabel(locale, m, k)}
          </span>
          <span dir="ltr" className={`${big} self-start`}>{money(p.sell)}</span>
          <span className={sub}>
            {cur} · {pick(locale, { en: "you pay the shop", ar: "تدفعه للمحل عند الشراء", tr: "kuyumcuya ödediğiniz", hi: "आप दुकान को देते हैं" })}
          </span>
        </div>
        {p.buy !== undefined ? (
          <div className={cell}>
            <span className={label}>
              {pick(locale, { en: "Buying price", ar: "سعر الشراء", tr: "Alış fiyatı", hi: "ख़रीद भाव" })}
              {" · "}
              {kLabel(locale, m, k)}
            </span>
            <span dir="ltr" className={`${big} self-start`}>{money(p.buy)}</span>
            <span className={sub}>
              {cur} · {pick(locale, { en: "the shop pays you", ar: "يدفعه لك المحل عند البيع", tr: "kuyumcunun size ödediği", hi: "दुकान आपको देती है" })}
            </span>
          </div>
        ) : null}
      </div>
      {p.buy !== undefined ? (
        <p className="mt-2 text-[13px] text-[var(--color-text-muted)]">
          {pick(locale, { en: "Difference (shop margin):", ar: "الفرق بين البيع والشراء (هامش المحل):", tr: "Fark (kuyumcu payı):", hi: "अंतर (दुकान का मार्जिन):" })}{" "}
          <span dir="ltr" className="num font-semibold text-[var(--color-text)]">{money(p.sell - p.buy)}</span>{" "}
          <span dir="ltr" className="num">({(((p.sell - p.buy) / p.sell) * 100).toFixed(1)}%)</span>
        </p>
      ) : null}
    </div>
  );
}

export function LocalMarketPrice({
  locale,
  quote,
  karat,
  countryName,
}: {
  locale: string;
  quote: LocalQuote | null;
  karat: string;
  countryName: string;
}) {
  if (!quote) return null;
  const w = quoteWhen(locale, quote);
  const source = pick(locale, quote.source.name);
  const hasBuy = quote.markets.some((m) => Object.values(m.prices).some((p) => p?.buy !== undefined));
  const estimate = quote.kind === "estimate" || quote.kind === "parallel-fx";
  const th = "px-3 py-2 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  const td = "num px-3 py-2 text-right text-sm";
  const updated = w
    ? `${pick(locale, { en: "Last update", ar: "آخر تحديث", tr: "Son güncelleme", hi: "आख़िरी अपडेट" })}: ${w.date}${w.time ? ` · ${w.time}` : ""}`
    : "";
  const checked = stillCurrentOn(locale, quote);
  const rate = fmtNum(quote.markets[0]?.usdRate ?? 0);
  const first = quote.markets[0];
  const firstK = first ? mainKarat(first, karat) : null;
  const headK = first && firstK ? kLabel(locale, first, firstK) : "";

  return (
    <section aria-labelledby="local-market-heading" className="space-y-4 border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="local-market-heading" className="text-lg font-semibold text-[var(--color-text)]">
          {!isTodaysPrice(quote)
            ? hasBuy
              ? pick(locale, {
                  en: `Latest gold buying and selling price in ${withThe(countryName)}${headK ? ` (${headK})` : ""}`,
                  ar: `أحدث سعر بيع وشراء لجرام الذهب${headK ? ` ${headK}` : ""} في ${countryName}`,
                  tr: `${countryName}: son altın alış ve satış fiyatları`,
                  hi: `${countryName} में सोने का ताज़ा ख़रीद और बिक्री भाव`,
                })
              : pick(locale, {
                  en: `Latest gold price in ${withThe(countryName)}${countryName.endsWith("s") ? "'" : "'s"} market`,
                  ar: `أحدث سعر للذهب في سوق ${countryName}`,
                  tr: `${countryName} piyasasında son altın fiyatı`,
                  hi: `${countryName} के बाज़ार में सोने का ताज़ा भाव`,
                })
            : hasBuy
              ? pick(locale, {
                  en: `${countryName} gold buying and selling price today${headK ? ` (${headK})` : ""}`,
                  ar: `سعر بيع وشراء جرام الذهب${headK ? ` ${headK}` : ""} في ${countryName} اليوم`,
                  tr: `${countryName} altın alış ve satış fiyatları bugün`,
                  hi: `${countryName} में आज सोने का ख़रीद और बिक्री भाव`,
                })
              : pick(locale, {
                  en: `Gold price in ${withThe(countryName)}${countryName.endsWith("s") ? "'" : "'s"} market today`,
                  ar: `سعر الذهب في سوق ${countryName} اليوم`,
                  tr: `${countryName} piyasasında bugün altın fiyatı`,
                  hi: `${countryName} के बाज़ार में आज सोने का भाव`,
                })}
        </h2>
        {updated ? <p className="text-[12.5px] text-[var(--color-text-dim)]">{updated}</p> : null}
      </div>
      {checked ? (
        <p className="text-[13px] text-[var(--color-text-muted)]">
          {estimate
            ? pick(locale, {
                en: `We read the source again on ${checked}: this is still its latest rate.`,
                ar: `راجعنا المصدر بتاريخ ${checked}، وما زال هذا أحدث سعر صرف نشره.`,
                tr: `Kaynağı ${checked} tarihinde yeniden okuduk: yayımladığı son kur hâlâ bu.`,
                hi: `हमने ${checked} को स्रोत दोबारा देखा: उसकी सबसे ताज़ा दर अब भी यही है।`,
              })
            : pick(locale, {
                en: `We read the source again on ${checked}: this is still its latest price.`,
                ar: `راجعنا المصدر بتاريخ ${checked}، وما زال هذا أحدث سعر نشره.`,
                tr: `Kaynağı ${checked} tarihinde yeniden okuduk: yayımladığı son fiyat hâlâ bu.`,
                hi: `हमने ${checked} को स्रोत दोबारा देखा: उसका सबसे ताज़ा भाव अब भी यही है।`,
              })}
        </p>
      ) : null}

      <div className={`grid gap-4 ${quote.markets.length > 1 ? "md:grid-cols-2" : "max-w-xl"}`}>
        {quote.markets.map((m) => {
          const k = mainKarat(m, karat);
          return k ? <Board key={m.label?.en ?? m.currency} locale={locale} m={m} k={k} estimate={estimate} /> : null;
        })}
      </div>

      {quote.markets.map((m) => (
        <div key={`t-${m.label?.en ?? m.currency}`} className="max-w-2xl overflow-x-auto">
          <table className="w-full border-collapse">
            <caption className="pb-1 text-start text-[13px] text-[var(--color-text-dim)]">
              {m.label ? `${pick(locale, m.label)} · ` : ""}
              {pick(locale, { en: "Price per gram", ar: "السعر للغرام", tr: "Gram fiyatı", hi: "प्रति ग्राम भाव" })} ({curName(locale, m)})
            </caption>
            <thead className="border-b border-[var(--color-border)]">
              <tr>
                <th scope="col" className={`${th} text-start`}>{pick(locale, { en: "Karat", ar: "العيار", tr: "Ayar", hi: "कैरेट" })}</th>
                <th scope="col" className={`${th} text-right`}>
                  {hasBuy ? pick(locale, { en: "Sell", ar: "البيع", tr: "Satış", hi: "बिक्री" }) : pick(locale, { en: "Price", ar: "السعر", tr: "Fiyat", hi: "भाव" })}
                </th>
                {hasBuy ? <th scope="col" className={`${th} text-right`}>{pick(locale, { en: "Buy", ar: "الشراء", tr: "Alış", hi: "ख़रीद" })}</th> : null}
                {hasBuy ? <th scope="col" className={`${th} hidden text-right sm:table-cell`}>{pick(locale, { en: "Difference", ar: "الفرق", tr: "Fark", hi: "अंतर" })}</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {ORDER.filter((k) => m.prices[k]).map((k) => {
                const p = m.prices[k]!;
                const strong = k === karat;
                return (
                  <tr key={k}>
                    <th scope="row" className={`px-3 py-2 text-start text-sm ${strong ? "font-bold" : "font-semibold"} text-[var(--color-text)]`}>{kLabel(locale, m, k)}</th>
                    <td dir="ltr" className={`${td} ${strong ? "font-bold text-[var(--color-text)]" : "text-[var(--color-text-muted)]"}`}>{money(p.sell)}</td>
                    {hasBuy ? <td dir="ltr" className={`${td} text-[var(--color-text-muted)]`}>{p.buy !== undefined ? money(p.buy) : "—"}</td> : null}
                    {hasBuy ? <td dir="ltr" className={`${td} hidden text-[var(--color-text-dim)] sm:table-cell`}>{p.buy !== undefined ? money(p.sell - p.buy) : "—"}</td> : null}
                  </tr>
                );
              })}
              {(m.coins ?? []).map((c) => (
                <tr key={c.name.en}>
                  <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">{pick(locale, c.name)}</th>
                  <td dir="ltr" className={`${td} text-[var(--color-text-muted)]`}>{money(c.sell)}</td>
                  {hasBuy ? <td dir="ltr" className={`${td} text-[var(--color-text-muted)]`}>{c.buy !== undefined ? money(c.buy) : "—"}</td> : null}
                  {hasBuy ? <td dir="ltr" className={`${td} hidden text-[var(--color-text-dim)] sm:table-cell`}>{c.buy !== undefined ? money(c.sell - c.buy) : "—"}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {quote.markets.filter((m) => m.note).map((m) => (
        <p key={`n-${m.currency}`} className="text-[13px] leading-6 text-[var(--color-text-dim)]">{pick(locale, m.note!)}</p>
      ))}
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">
        {quote.kind === "parallel-fx"
          ? pick(locale, {
              en: `An estimate: the world price at the parallel-market dollar rate (${rate}); shops can differ a little.`,
              ar: `سعر تقديري: السعر العالمي محسوبًا بسعر الدولار في السوق الموازية (${rate})، وقد يختلف قليلًا من محل لآخر.`,
              tr: `Tahmini fiyat: paralel piyasa dolar kuruyla (${rate}) dünya fiyatı; kuyumcular biraz farklı olabilir.`,
              hi: `अनुमानित भाव: समानांतर बाज़ार डॉलर दर (${rate}) पर विश्व भाव; दुकानों में थोड़ा अंतर हो सकता है।`,
            })
          : quote.kind === "estimate"
            ? null
            : pick(locale, {
                en: "Shops add a making charge on top of the selling price. The world price below has no shop margin and is updated every minute while the world market is open.",
                ar: "تضيف المحلات المصنعية فوق سعر البيع. أما السعر العالمي في الأسفل فلا يشمل هامش المحلات، ويتحدث كل دقيقة ما دام السوق العالمي مفتوحًا.",
                tr: "Kuyumcular satış fiyatına işçilik ekler. Aşağıdaki dünya fiyatı kuyumcu payı içermez ve dünya piyasası açıkken dakikada bir güncellenir.",
                hi: "दुकानें बिक्री भाव के ऊपर बनवाई जोड़ती हैं। नीचे के विश्व भाव में दुकान का मार्जिन नहीं है और विश्व बाज़ार खुला रहने तक वह हर मिनट अपडेट होता है।",
              })}{" "}
        {quote.kind === "estimate" ? (
          <span>{pick(locale, { en: "Source", ar: "المصدر", tr: "Kaynak", hi: "स्रोत" })}: {source}</span>
        ) : (
          <a href={quote.source.url} target="_blank" rel="nofollow noopener" className="text-[var(--color-gold)] underline underline-offset-2">
            {pick(locale, { en: "Source", ar: "المصدر", tr: "Kaynak", hi: "स्रोत" })}: {source}
          </a>
        )}
      </p>
      <StudyLink locale={locale} study="shops" />
    </section>
  );
}
