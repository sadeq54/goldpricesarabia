import { pctColor, periodLabel, signedPct, TABLE, TD, TH } from "@/components/MovesTable";
import { getCachedFxOn } from "@/lib/cached-fetchers";
import type { FxRates } from "@/lib/fx";
import type { GoldApiResponse } from "@/lib/goldapi";
import { pick, withThe } from "@/lib/i18n-text";
import { karatLabel } from "@/lib/karat-label";
import { closeOn, dayBefore, type Close, type Period } from "@/lib/price-moves";
import { currencyName, dateLabel, fmtNum, KARAT_DEFS, OZ_G } from "@/lib/seo";

const PERIODS: Period[] = ["1m", "3m", "6m", "1y"];

/** Markets that price gold at another rate than the published one: its history would mislead there. */
const OTHER_RATE = new Set(["algeria", "libya", "yemen", "syria", "iraq", "myanmar"]);

/**
 * What a gram cost one, three, six and twelve months ago, at the exchange rate
 * of that day. The charts convert the whole past at today's rate, so in Egypt or
 * Turkey they cannot say how much dearer gold became in local money.
 */
export async function YearAgoPrice({
  locale,
  slug,
  countryName,
  currency,
  karat,
  spot,
  fx,
  history,
}: {
  locale: string;
  slug: string;
  countryName: string;
  currency: string;
  karat: string;
  spot: GoldApiResponse | null;
  fx: FxRates;
  history: readonly Close[];
}) {
  const def = KARAT_DEFS.find((k) => k.key === karat.toLowerCase());
  const rate = currency === "USD" ? 1 : Number(fx[currency]);
  if (!spot || !def || !(rate > 0) || OTHER_RATE.has(slug)) return null;
  const today = new Date(spot.timestamp * 1000).toISOString().slice(0, 10);
  const now = (spot.price / OZ_G) * def.purity * rate;
  const found = await Promise.all(
    PERIODS.map(async (period) => {
      const then = closeOn(history, dayBefore(today, period));
      if (!then || !(then.close > 0)) return null;
      const oldRate = currency === "USD" ? 1 : (await getCachedFxOn(then.date))?.[currency];
      if (!oldRate) return null;
      const gram = (then.close / OZ_G) * def.purity * oldRate;
      return { period, date: then.date, gram, pct: (now / gram - 1) * 100, usdPct: (spot.price / then.close - 1) * 100, oldRate };
    }),
  );
  const rows = found.filter((r) => r !== null);
  const year = rows.find((r) => r.period === "1y");
  if (!year) return null;

  const cur = currencyName(currency, locale);
  const k = karatLabel(locale, def.label);
  const country = locale === "en" ? withThe(countryName) : countryName;
  const money = (v: number) => fmtNum(v, now >= 500 ? 0 : 2);
  const on = (iso: string) => dateLabel(locale, new Date(`${iso}T12:00:00Z`));
  const size = Math.abs(year.pct).toFixed(1);
  const up = year.pct >= 0;
  const usd = signedPct(year.usdPct);
  const perDollar = (v: number) => fmtNum(v, v < 10 ? 3 : v < 1000 ? 2 : 0);
  const [was, is] = [perDollar(year.oldRate), perDollar(rate)];
  const why =
    currency === "USD"
      ? null
      : was === is
        ? pick(locale, {
            en: `The change in dollars is the same (${usd}), because a dollar still costs ${currency} ${is}.`,
            ar: `والتغيّر بالدولار هو نفسه (${usd})، لأن الدولار ما زال بـ${is} ${cur}.`,
            tr: `Dolar bazında değişim de aynı (${usd}), çünkü dolar hâlâ ${is} ${cur}.`,
            hi: `डॉलर में भी बदलाव इतना ही है (${usd}), क्योंकि एक डॉलर अब भी ${is} ${currency} का है।`,
          })
        : Math.abs(rate / year.oldRate - 1) < 0.01
          ? pick(locale, {
              en: `The change in dollars is about the same (${usd}), because the exchange rate hardly moved: a dollar cost ${currency} ${was} then and ${currency} ${is} now.`,
              ar: `والتغيّر بالدولار قريب منه (${usd})، لأن سعر الصرف لم يتحرك إلا قليلًا: كان الدولار بـ${was} ${cur} وهو اليوم بـ${is}.`,
              tr: `Dolar bazında değişim buna yakın (${usd}), çünkü kur neredeyse hiç oynamadı: dolar o gün ${was}, bugün ${is} ${cur}.`,
              hi: `डॉलर में बदलाव लगभग इतना ही है (${usd}), क्योंकि विनिमय दर कम ही बदली: तब एक डॉलर ${was} ${currency} का था, आज ${is} का है।`,
            })
          : pick(locale, {
              en: `In dollars the change was ${usd}. The exchange rate made the difference: a dollar cost ${currency} ${was} then and ${currency} ${is} now.`,
              ar: `أما بالدولار فكان التغيّر ${usd}. والفرق سببه سعر الصرف: كان الدولار بـ${was} ${cur} وهو اليوم بـ${is}.`,
              tr: `Dolar bazında değişim ${usd} oldu. Aradaki fark döviz kurundan geliyor: dolar o gün ${was}, bugün ${is} ${cur}.`,
              hi: `डॉलर में बदलाव ${usd} रहा। फ़र्क विनिमय दर से आया: तब एक डॉलर ${was} ${currency} का था, आज ${is} का है।`,
            });

  return (
    <section aria-labelledby="year-ago-heading" className="max-w-3xl space-y-3">
      <h2 id="year-ago-heading" className="text-xl font-semibold text-[var(--color-text)]">
        {pick(locale, {
          en: `How much was gold in ${country} a year ago?`,
          ar: `كم كان سعر الذهب في ${country} قبل سنة؟`,
          tr: `${country}: altın bir yıl önce ne kadardı?`,
          hi: `एक साल पहले ${country} में सोने का भाव कितना था?`,
        })}
      </h2>
      <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
        {pick(locale, {
          en: `On ${on(year.date)} a gram of ${k} was worth ${currency} ${money(year.gram)} at the world price. Today it is ${currency} ${money(now)}, which is ${size}% ${up ? "more" : "less"}.`,
          ar: `في ${on(year.date)} كان جرام ${k} يساوي ${money(year.gram)} ${cur} بالسعر العالمي. وهو اليوم ${money(now)}، أي ${up ? "أعلى" : "أقل"} بنسبة ${size}%.`,
          tr: `${on(year.date)} tarihinde ${k} gram altın dünya fiyatıyla ${money(year.gram)} ${cur} ediyordu. Bugün ${money(now)}; yani %${size} daha ${up ? "yüksek" : "düşük"}.`,
          hi: `${on(year.date)} को ${k} सोने का एक ग्राम विश्व भाव पर ${money(year.gram)} ${currency} का था। आज यह ${money(now)} ${currency} है, यानी ${size}% ${up ? "ज़्यादा" : "कम"}।`,
        })}
        {why ? ` ${why}` : null}
      </p>
      <table className={TABLE}>
        <thead className="border-b border-[var(--color-border)]">
          <tr>
            <th scope="col" className={`${TH} text-start`}>{pick(locale, { en: "Before", ar: "قبل", tr: "Önce", hi: "पहले" })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: `${k}, 1 g (${currency})`, ar: `جرام ${k} (${currency})`, tr: `${k}, 1 g (${currency})`, hi: `${k}, 1 ग्राम (${currency})` })}</th>
            <th scope="col" className={`${TH} text-right`}>{pick(locale, { en: "Change until today", ar: "التغيّر حتى اليوم", tr: "Bugüne kadar değişim", hi: "आज तक का बदलाव" })}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {rows.map((r) => (
            <tr key={r.period}>
              <th scope="row" className="px-3 py-2 text-start text-sm font-semibold text-[var(--color-text)]">
                {periodLabel(locale, r.period)}
                <span className="block text-[12px] font-normal text-[var(--color-text-dim)]">{on(r.date)}</span>
              </th>
              <td dir="ltr" className={`${TD} text-[var(--color-text)]`}>{money(r.gram)}</td>
              <td dir="ltr" className={`${TD} font-semibold`} style={pctColor(r.pct)}>{signedPct(r.pct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[13px] leading-6 text-[var(--color-text-dim)]">
        {pick(locale, {
          en: "Daily closes of the COMEX future converted at each day's own exchange rate, without shop margin or making charge.",
          ar: "أسعار إغلاق عقود COMEX الآجلة محوّلة بسعر صرف كل يوم نفسه، من دون هامش المحل أو المصنعية.",
          tr: "COMEX vadeli kapanışları, her günün kendi kuruyla çevrilmiştir; kuyumcu payı ve işçilik hariç.",
          hi: "COMEX वायदा के बंद भाव, हर दिन की अपनी विनिमय दर पर; दुकान का मार्जिन और बनवाई शामिल नहीं।",
        })}
      </p>
    </section>
  );
}
