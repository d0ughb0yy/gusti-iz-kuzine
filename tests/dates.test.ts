import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDayMonth, formatFullDate, formatWeekday, getNextDate } from '../src/lib/dates.ts';

const iso = '2026-12-28T19:30:00+01:00';

test('full date is formatted in the page language from iso', () => {
  assert.equal(formatFullDate(iso, 'hr'), 'ponedjeljak, 28. prosinca 2026.');
  assert.equal(formatFullDate(iso, 'en'), 'Monday, 28 December 2026');
});

test('weekday and day-month come from the same iso', () => {
  assert.equal(formatWeekday(iso, 'hr'), 'ponedjeljak');
  assert.equal(formatWeekday(iso, 'en'), 'Monday');
  assert.equal(formatDayMonth(iso, 'hr'), '28. prosinca');
  assert.equal(formatDayMonth(iso, 'en'), '28 December');
});

test('getNextDate picks the first future entry by iso', () => {
  const dates = [
    { time: '19:30', iso: '2026-12-05T19:30:00+01:00' },
    { time: '19:30', iso: '2026-12-28T19:30:00+01:00' },
  ];
  const next = getNextDate(dates, new Date('2026-12-10T00:00:00Z'));
  assert.equal(next?.iso, iso);
});
