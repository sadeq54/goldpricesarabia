import { karatLabel } from "@/lib/karat-label";
import { pick } from "@/lib/i18n-text";
import { quoteDate, type LocalKarat, type LocalMarket, type LocalQuote } from "@/lib/local-market";
import { currencyName, dateLabel, fmtNum } from "@/lib/seo";

/**
 * The price local shops charge, before the live world price. Locals compare
 * our page with the syndicate or market price the other results show; a world
 * price 3% (Jordan) to 40% (Libya) lower read as a wrong price. This block
 * answers with the market's own sell/buy, names the source and its date, and
 * says what the live price below is. Server-rendered, so crawlers read it.
 */
const ORDER: LocalKarat[] = ["24k", "22k", "21k", "18k", "14k"];

const frac = (n: number) => (n >= 1000 ? 0 : 2);
const money = (n: number) => fmtNum(n, frac(n));

function kLabel(locale: string, m: LocalMarket, k: LocalKarat): string {
  const own = m.karatNames?.[k];
  return own ? pick(locale, own) : karatLabel(locale, k);
}

function curName(locale: string, m: LocalMarket): string {
  const base = currencyName(m.currency, locale);
  return m.currencyNote ? `${base} (${pick(locale, m.currencyNote)})` : base;
}

function answer(locale: string, q: LocalQuote, m: LocalMarket, karat: LocalKarat, when: string, source: string): string {
  const p = m.prices[karat]!;
  const k = kLabel(locale, m, karat);
  const cur = curName(locale, m);
  const where = m.label ? pick(locale, m.label) : "";
  if (q.kind === "estimate") {
    return pick(locale, {
      en: `${k}: about ${money(p.sell)} ${cur} a gram in the local market (estimate), ${when}.`,
      ar: `${k}: نحو ${money(p.sell)} ${cur} للجرام في السوق المحلية (تقدير)، ${when}.`,
      tr: `${k}: yerel piyasada gramı yaklaşık ${money(p.sell)} ${cur} (tahmin), ${when}.`,
      hi: `${k}: स्थानीय बाज़ार में लगभग ${money(p.sell)} ${cur} प्रति ग्राम (अनुमान), ${when}।`,
    });
  }
  if (q.kind === "parallel-fx") {
    const rate = m.usdRate ? fmtNum(m.usdRate) : "";
    return pick(locale, {
      en: `${k}: about ${money(p.sell)} ${cur} a gram at the parallel-market dollar rate (${rate}), ${when}.`,
      ar: `${k}: نحو ${money(p.sell)} ${cur} للجرام بسعر الدولار في السوق الموازية (${rate})، ${when}.`,
      tr: `${k}: paralel piyasa dolar kuruyla (${rate}) gramı yaklaşık ${money(p.sell)} ${cur}, ${when}.`,
      hi: `${k}: समानांतर बाज़ार की डॉलर दर (${rate}) पर लगभग ${money(p.sell)} ${cur} प्रति ग्राम, ${when}।`,
    });
  }
  if (p.buy !== undefined) {
    return pick(locale, {
      en: `${where ? `${where}, ` : ""}${k}: shops sell at ${money(p.sell)} ${cur} a gram and buy at ${money(p.buy)}, according to ${source}, ${when}.`,
      ar: `${where ? `في ${where}، ` : ""}${k}: سعر البيع ${money(p.sell)} ${cur} للجرام، وسعر الشراء ${money(p.buy)}، حسب ${source}، ${when}.`,
      tr: `${where ? `${where}, ` : ""}${k}: satış gramı ${money(p.sell)} ${cur}, alış ${money(p.buy)} (${source}, ${when}).`,
      hi: `${where ? `${where}, ` : ""}${k}: बिक्री भाव ${money(p.sell)} ${cur} प्रति ग्राम, ख़रीद ${money(p.buy)} (${source}, ${when})।`,
    });
  }
  return pick(locale, {
    en: `${where ? `${where}, ` : ""}${k}: ${money(p.sell)} ${cur} a gram, according to ${source}, ${when}.`,
    ar: `${where ? `في ${where}، ` : ""}${k}: ${money(p.sell)} ${cur} للجرام، حسب ${source}، ${when}.`,
    tr: `${where ? `${where}, ` : ""}${k}: gramı ${money(p.sell)} ${cur} (${source}, ${when}).`,
    hi: `${where ? `${where}, ` : ""}${k}: ${money(p.sell)} ${cur} प्रति ग्राम (${source}, ${when})।`,
  });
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
  const d = quoteDate(quote);
  const when = d
    ? pick(locale, { en: `on ${dateLabel(locale, d)}`, ar: `بتاريخ ${dateLabel(locale, d)}`, tr: dateLabel(locale, d), hi: dateLabel(locale, d) })
    : "";
  const source = pick(locale, quote.source.name);
  const th = "px-3 py-2 text-[12.5px] font-semibold text-[var(--color-text-dim)]";
  const td = "num px-3 py-2 text-right text-sm";
  const hasBuy = quote.markets.some((m) => Object.values(m.prices).some((p) => p?.buy !== undefined));

  return (
    <section aria-labelledby="local-market-heading" className="space-y-3 border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5">
      <h2 id="local-market-heading" className="text-lg font-semibold text-[var(--color-text)]">
        {pick(locale, {
          en: `Gold price in ${countryName}'s market today`,
          ar: `سعر الذهب في سوق ${countryName} اليوم`,
          tr: `${countryName} piyasasında bugün altın fiyatı`,
          hi: `${countryName} के बाज़ार में आज सोने का भाव`,
        })}
      </h2>
      {quote.markets.map((m) => {
        const main = (m.prices[karat as LocalKarat] ? karat : m.prices["21k"] ? "21k" : ORDER.find((k) => m.prices[k])) as LocalKarat;
        return (
          <p key={m.label?.en ?? m.currency} className="text-[15px] leading-[1.85] text-[var(--color-text)]">
            {answer(locale, quote, m, main, when, source)}
          </p>
        );
      })}
      {quote.markets.map((m) => (
        <div key={`t-${m.label?.en ?? m.currency}`} className="max-w-2xl overflow-x-auto">
          <table className="w-full border-collapse">
            <caption className="pb-1 text-start text-[13px] text-[var(--color-text-dim)]">
              {m.label ? `${pick(locale, m.label)} · ` : ""}
              {pick(locale, { en: "Price per gram", ar: "السعر للجرام", tr: "Gram fiyatı", hi: "प्रति ग्राम भाव" })} ({curName(locale, m)})
            </caption>
            <thead className="border-b border-[var(--color-border)]">
              <tr>
                <th scope="col" className={`${th} text-start`}>{pick(locale, { en: "Karat", ar: "العيار", tr: "Ayar", hi: "कैरेट" })}</th>
                <th scope="col" className={`${th} text-right`}>
                  {hasBuy ? pick(locale, { en: "Sell", ar: "البيع", tr: "Satış", hi: "बिक्री" }) : pick(locale, { en: "Price", ar: "السعر", tr: "Fiyat", hi: "भाव" })}
                </th>
                {hasBuy ? <th scope="col" className={`${th} text-right`}>{pick(locale, { en: "Buy", ar: "الشراء", tr: "Alış", hi: "ख़रीद" })}</th> : null}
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
                  </tr>
                );
              })}
              {(m.coins ?? []).map((c) => (
                <tr key={c.name.en}>
                  <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">{pick(locale, c.name)}</th>
                  <td dir="ltr" className={`${td} text-[var(--color-text-muted)]`}>{money(c.sell)}</td>
                  {hasBuy ? <td dir="ltr" className={`${td} text-[var(--color-text-muted)]`}>{c.buy !== undefined ? money(c.buy) : "—"}</td> : null}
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
        {quote.kind === "estimate" ? null : quote.kind === "parallel-fx"
          ? pick(locale, {
              en: "An estimate: the world price at the parallel-market dollar rate; shops can differ a little.",
              ar: "سعر تقديري: السعر العالمي محسوبًا بسعر الدولار في السوق الموازية، وقد يختلف قليلًا من محل لآخر.",
              tr: "Tahmini fiyat: paralel piyasa dolar kuruyla dünya fiyatı; kuyumcular biraz farklı olabilir.",
              hi: "अनुमानित भाव: समानांतर बाज़ार की डॉलर दर पर विश्व भाव; दुकानों में थोड़ा अंतर हो सकता है।",
            })
          : pick(locale, {
              en: "Shops add a making charge. The world price below moves every second and has no shop margin.",
              ar: "تضيف المحلات المصنعية فوق هذا السعر. أما السعر العالمي في الأسفل فيتحرك لحظيًا ولا يشمل هامش المحلات.",
              tr: "Kuyumcular işçilik ekler. Aşağıdaki dünya fiyatı anlık değişir ve kuyumcu payı içermez.",
              hi: "दुकानें बनवाई अलग से जोड़ती हैं। नीचे का विश्व भाव हर पल बदलता है और उसमें दुकान का मार्जिन नहीं है।",
            })}{" "}
        {quote.kind === "estimate" ? (
          <span>{pick(locale, { en: "Source", ar: "المصدر", tr: "Kaynak", hi: "स्रोत" })}: {source}</span>
        ) : (
          <a href={quote.source.url} target="_blank" rel="nofollow noopener" className="text-[var(--color-gold)] hover:underline">
            {pick(locale, { en: "Source", ar: "المصدر", tr: "Kaynak", hi: "स्रोत" })}: {source}
          </a>
        )}
      </p>
    </section>
  );
}
