/** A content entry with an ISO timestamp. */
type DatedEntry = { iso: string };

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
