import { karatLabel } from "@/lib/karat-label";
import { pick } from "@/lib/i18n-text";
import { currencyName, dateLabel, fmtNum } from "@/lib/seo";

import type { LocalKarat, LocalMarket, LocalQuote } from "./sources";

/** Prices under 1,000 keep two decimals (74.80); larger ones none (5,635). */
export const money = (n: number) => fmtNum(n, n >= 1000 ? 0 : 2);

export function curName(locale: string, m: LocalMarket): string {
  const base = currencyName(m.currency, locale);
  return m.currencyNote ? `${base} (${pick(locale, m.currencyNote)})` : base;
}

export function kLabel(locale: string, m: LocalMarket, k: LocalKarat): string {
  const own = m.karatNames?.[k];
  return own ? pick(locale, own) : karatLabel(locale, k);
}

/**
 * When the market set its price, in the market's own clock: the ISO string
 * carries the local offset ("2026-12-26T00:07:34+02:00" is the 26th in Cairo,
 * though it is still the 25th in UTC), so date and time are read from it.
 */
export function quoteWhen(locale: string, q: LocalQuote): { date: string; time: string | null } | null {
  const iso = q.asOf ?? q.fetchedAt;
  const m = iso?.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const date = dateLabel(locale, new Date(`${m[1]}T12:00:00Z`));
  return { date, time: q.asOf && m[2] ? `${m[2]}:${m[3]}` : null };
}

/**
 * Whether the market set this price today (Mecca's date). A source that last
 * changed yesterday evening gives the latest price, not today's.
 */
export function isTodaysPrice(q: LocalQuote): boolean {
  const set = (q.asOf ?? q.fetchedAt)?.slice(0, 10);
  const made = q.checkedAt ?? q.fetchedAt;
  return !!set && !!made && set >= new Date(Date.parse(made) + 3 * 3_600_000).toISOString().slice(0, 10);
}

/**
 * For a price set on an earlier day: the day we last read the source and it
 * still showed this price. Null when the price is from today.
 */
export function stillCurrentOn(locale: string, q: LocalQuote): string | null {
  if (!q.asOf || !q.fetchedAt || isTodaysPrice(q)) return null;
  const day = new Date(Date.parse(q.fetchedAt) + 3 * 3_600_000).toISOString().slice(0, 10);
  return day > q.asOf.slice(0, 10) ? dateLabel(locale, new Date(`${day}T12:00:00Z`)) : null;
}

/** The karat to lead with: the page's own, else 21K, else the first the market has. */
export function mainKarat(m: LocalMarket, karat: string): LocalKarat | null {
  if (m.prices[karat as LocalKarat]) return karat as LocalKarat;
  if (m.prices["21k"]) return "21k";
  return (["24k", "22k", "18k", "14k"] as LocalKarat[]).find((k) => m.prices[k]) ?? null;
}

export type Faq = { q: string; a: string };

/**
 * Questions people type about buying and selling ("سعر بيع وشراء الذهب",
 * "الفرق بين سعر البيع والشراء", "كم يشتري الصايغ الذهب المستعمل"), answered
 * with today's market numbers. Only for markets that publish both prices.
 */
export function buySellFaqs(locale: string, q: LocalQuote | null, karat: string, country: string): Faq[] {
  const m = q?.markets[0];
  if (!q || !m || q.kind === "estimate" || q.kind === "parallel-fx") return [];
  const k = mainKarat(m, karat);
  const p = k ? m.prices[k] : undefined;
  if (!k || !p || p.buy === undefined) return [];
  const cur = curName(locale, m);
  const kl = kLabel(locale, m, k);
  const w = quoteWhen(locale, q);
  const when = w ? w.date : "";
  const source = pick(locale, q.source.name);
  const diff = money(p.sell - p.buy);
  const pct = (((p.sell - p.buy) / p.sell) * 100).toFixed(1);
  return [
    {
      q: pick(locale, {
        en: `What are the buying and selling prices of ${kl} gold in ${country} today?`,
        ar: `كم سعر بيع وشراء الذهب ${kl} في ${country} اليوم؟`,
        tr: `${country}'da bugün ${kl} altın alış ve satış fiyatı ne kadar?`,
        hi: `${country} में आज ${kl} सोने का ख़रीद और बिक्री भाव क्या है?`,
      }),
      a: pick(locale, {
        en: `Shops sell ${kl} gold at ${money(p.sell)} ${cur} a gram and buy it back at ${money(p.buy)} ${cur}, a difference of ${diff} (${pct}%), according to ${source} on ${when}.`,
        ar: `سعر البيع ${money(p.sell)} ${cur} للغرام وسعر الشراء ${money(p.buy)} ${cur}، والفرق بينهما ${diff} (${pct}%)، حسب ${source} بتاريخ ${when}.`,
        tr: `Kuyumcular ${kl} altını gramı ${money(p.sell)} ${cur}'dan satıyor, ${money(p.buy)} ${cur}'dan alıyor; fark ${diff} (%${pct}). Kaynak: ${source}, ${when}.`,
        hi: `दुकानें ${kl} सोना ${money(p.sell)} ${cur} प्रति ग्राम बेचती हैं और ${money(p.buy)} ${cur} में ख़रीदती हैं; अंतर ${diff} (${pct}%)। स्रोत: ${source}, ${when}।`,
      }),
    },
    {
      q: pick(locale, {
        en: "What is the difference between the selling and the buying price?",
        ar: "ما الفرق بين سعر البيع وسعر الشراء؟",
        tr: "Satış fiyatı ile alış fiyatı arasındaki fark nedir?",
        hi: "बिक्री भाव और ख़रीद भाव में क्या फ़र्क़ है?",
      }),
      a: pick(locale, {
        en: `The selling price is what you pay the shop when you buy gold; the buying price is what the shop pays you when you sell it. The gap (${diff} ${cur} a gram for ${kl} on ${when}) is the shop's margin, and the making charge is added on top of the selling price.`,
        ar: `سعر البيع هو ما تدفعه للمحل عندما تشتري الذهب، وسعر الشراء هو ما يدفعه لك المحل عندما تبيعه ذهبك. الفرق (${diff} ${cur} للغرام ${kl} بتاريخ ${when}) هو هامش المحل، والمصنعية تُضاف فوق سعر البيع.`,
        tr: `Satış fiyatı altın alırken kuyumcuya ödediğiniz, alış fiyatı ise altınınızı satarken kuyumcunun size ödediği fiyattır. Aradaki fark (${when}: ${kl} için gramda ${diff} ${cur}) kuyumcunun payıdır; işçilik satış fiyatına eklenir.`,
        hi: `बिक्री भाव वह है जो आप सोना ख़रीदते समय दुकान को देते हैं; ख़रीद भाव वह है जो दुकान आपका सोना ख़रीदते समय आपको देती है। अंतर (${when}: ${kl} के लिए ${diff} ${cur} प्रति ग्राम) दुकान का मार्जिन है, और बनवाई बिक्री भाव के ऊपर जुड़ती है।`,
      }),
    },
    {
      q: pick(locale, {
        en: `How much do shops in ${country} pay for used ${kl} gold?`,
        ar: `كم سعر شراء الذهب المستعمل (الكسر) ${kl} في ${country}؟`,
        tr: `${country}'da kuyumcular kullanılmış ${kl} altına ne kadar veriyor?`,
        hi: `${country} में दुकानें पुराने ${kl} सोने का कितना देती हैं?`,
      }),
      a: pick(locale, {
        en: `Around the buying price: ${money(p.buy)} ${cur} a gram on ${when} (${source}). A shop can pay a little less for scratched or mixed pieces.`,
        ar: `بحدود سعر الشراء: ${money(p.buy)} ${cur} للغرام بتاريخ ${when} (${source}). وقد يدفع المحل أقل بقليل للقطع المتضررة أو المخلوطة.`,
        tr: `Alış fiyatı civarında: gramı ${money(p.buy)} ${cur} (${source}, ${when}). Hasarlı parçalar için biraz daha az ödenebilir.`,
        hi: `लगभग ख़रीद भाव पर: ${money(p.buy)} ${cur} प्रति ग्राम (${source}, ${when})। टूटे या मिले-जुले गहनों के लिए थोड़ा कम मिल सकता है।`,
      }),
    },
  ];
}
