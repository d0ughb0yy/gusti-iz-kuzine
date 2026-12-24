import type { Lang } from './content';

/** A content entry with an ISO timestamp. */
type DatedEntry = { iso: string };

/** The dinner is served in Istria; dates format in the site's own time zone. */
const TIME_ZONE = 'Europe/Zagreb';
const DATE_LOCALE = { hr: 'hr-HR', en: 'en-GB' } as const;

/**
 * Locale-formatted date parts. The hand-written date labels were removed from
 * the content so a changed `iso` always updates the weekday and date together.
 */
function formatDate(iso: string, lang: Lang, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], { ...options, timeZone: TIME_ZONE }).format(
    new Date(iso),
  );
}

/** Full date with weekday, e.g. "ponedjeljak, 28. prosinca 2026." / "Monday, 28 December 2026". */
export function formatFullDate(iso: string, lang: Lang): string {
  return formatDate(iso, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Weekday only, e.g. "ponedjeljak" / "Monday". */
export function formatWeekday(iso: string, lang: Lang): string {
  return formatDate(iso, lang, { weekday: 'long' });
}

/** Day and month only, e.g. "28. prosinca" / "28 December". */
export function formatDayMonth(iso: string, lang: Lang): string {
  return formatDate(iso, lang, { day: 'numeric', month: 'long' });
}

/**
 * The first date at or after `now`, in chronological order.
 * `now` is injectable so the build-time selection can be tested without
 * changing the system clock.
 */
export function getNextDate<T extends DatedEntry>(
  dates: readonly T[],
  now: Date = new Date(),
): T | undefined {
  const nowMs = now.getTime();
  return dates
    .filter((date) => new Date(date.iso).getTime() >= nowMs)
    .sort((a, b) => new Date(a.iso).getTime() - new Date(b.iso).getTime())[0];
}
