import test from 'node:test';
import assert from 'node:assert/strict';
import { getLoanStatusSummary, getReportRows, getSavingsTrend, getVillagePerformance, parseReportDate, toCsv } from './reporting.js';

test('parses ISO, localized numeric, and month-name dates', () => {
  assert.equal(parseReportDate('2026-10-26').getMonth(), 9);
  assert.equal(parseReportDate('26/10/2026').getDate(), 26);
  assert.equal(parseReportDate('15 Jul 2026').getMonth(), 6);
  assert.equal(parseReportDate('not a date'), null);
});

test('aggregates savings transactions into six calendar months', () => {
  const trend = getSavingsTrend([
    { date: '2026-10-02', amount: 250 },
    { date: '26/10/2026', amount: 500 },
    { date: '2026-04-01', amount: 999 }
  ], new Date(2026, 9, 26));

  assert.equal(trend.length, 6);
  assert.equal(trend[0].key, '2026-05');
  assert.equal(trend.at(-1).key, '2026-10');
  assert.equal(trend.at(-1).amount, 750);
});

test('summarizes village members and loan statuses', () => {
  const villages = getVillagePerformance([
    { village: 'Bagh', savings: 100 },
    { village: 'Bagh', savings: 200 },
    { village: '', savings: 50 }
  ]);
  assert.deepEqual(villages[0], { village: 'Bagh', members: 2, savings: 300 });
  assert.equal(villages[1].village, 'Unassigned');

  const loans = getLoanStatusSummary([
    { status: 'Approved', amount: 1000 },
    { status: 'Approved', amount: 500 },
    { status: 'Pending', amount: 200 }
  ]);
  assert.deepEqual(loans, [
    { status: 'Approved', count: 2, amount: 1500 },
    { status: 'Pending', count: 1, amount: 200 }
  ]);
});

test('creates combined export rows and escapes CSV values', () => {
  const rows = getReportRows({
    members: [{ name: 'Devi, Shanti', village: 'Bagh', savings: 100 }],
    savings: [{ member: 'Devi, Shanti', amount: 50, date: '2026-10-26' }],
    loans: [],
    payments: [],
    meetings: []
  });
  const csv = toCsv(rows);

  assert.equal(rows.length, 2);
  assert.match(csv, /"Devi, Shanti"/);
  assert.match(csv, /Member,"Devi, Shanti"/);
  assert.match(toCsv([{ section: 'Member', name: '=HYPERLINK("https://example.test")' }]), /'=HYPERLINK/);
});
