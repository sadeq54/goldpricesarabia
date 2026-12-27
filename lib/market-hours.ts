/**
 * When a quote is the last one before the weekend.
 *
 * World gold trades from Sunday 18:00 to Friday 17:00, New York time. A quote
 * stamped at the end of that week stays on the page until Sunday night, so
 * its text must say "last price, Friday", not "today" (an outside review read
 * "Today" beside a two-day-old date, 2026-12-27). This needs only the quote's
 * own time, so the server and the browser always agree.
 */
const NEW_YORK = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function newYork(ts: number) {
  const p = Object.fromEntries(NEW_YORK.formatToParts(new Date(ts * 1000)).map((x) => [x.type, x.value]));
  return { weekday: p.weekday, minutes: Number(p.hour) * 60 + Number(p.minute), iso: `${p.year}-${p.month}-${p.day}` };
}

/** `ts` in seconds. True from five minutes before Friday's close to Sunday's open. */
export function isWeekendQuote(ts: number): boolean {
  if (!(ts > 0)) return false;
  const { weekday, minutes } = newYork(ts);
  return weekday === "Sat" || (weekday === "Fri" && minutes >= 16 * 60 + 55) || (weekday === "Sun" && minutes < 18 * 60);
}

/** The New York trading day a quote belongs to, as noon UTC of that date. */
export function tradeDay(ts: number): Date {
  return new Date(`${newYork(ts).iso}T12:00:00Z`);
}
