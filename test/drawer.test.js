const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../drawer.js');

test('labels', () => {
  assert.equal(D.label(500, 3), '0.5');
  assert.equal(D.label(50000, 3), '50');
  assert.equal(D.label(25, 3), '0.025');
  assert.equal(D.label(50, 2), '0.5');
});

test('count and compare with expected sales after the float', () => {
  const r = D.count({ 20000: 2, 1000: 3, 500: 1, 100: 4, 25: 2 }, 33000, 10000);
  assert.equal(r.total, 43950);
  assert.equal(r.pieces, 12);
  assert.equal(r.cashSales, 33950);
  assert.equal(r.difference, 950);
  assert.equal(r.status, 'over');
  assert.equal(D.count({ 1000: 5 }, 5000, 0).status, 'balanced');
  assert.equal(D.count({ 1000: 4 }, 5000, 0).status, 'short');
  assert.equal(D.count({ 1000: -3, 500: 'x' }, 0, 0).total, 0);
});

test('float breakdown', () => {
  const b = D.breakdown(10000, D.CURRENCIES.OMR.notes.concat(D.CURRENCIES.OMR.coins));
  assert.deepEqual(b.pieces, { 10000: 1 });
  const c = D.breakdown(1885, D.CURRENCIES.OMR.notes.concat(D.CURRENCIES.OMR.coins));
  assert.deepEqual(c.pieces, { 1000: 1, 500: 1, 100: 3, 50: 1, 25: 1, 10: 1 });
  assert.equal(c.remainder, 0);
});

test('split keeps the float from counted pieces and deposits the rest', () => {
  // 2 x 20, 3 x 1, 1 x 0.5, 4 x 0.1, 2 x 0.025 rial; float 10 rial
  const s = D.split({ 20000: 2, 1000: 3, 500: 1, 100: 4, 25: 2 }, 10000);
  assert.equal(s.keepTotal + s.depositTotal, 43950);
  assert.equal(s.short, 6050); // can't break a 20, so only 3.950 stays
  assert.equal(s.keepTotal, 3950);
  const t = D.split({ 5000: 2, 1000: 10, 100: 10 }, 10000);
  assert.equal(t.short, 0);
  assert.equal(t.keepTotal, 10000);
  assert.equal(t.depositTotal, 11000);
  assert.ok(t.deposit[5000] >= 1);
});

test('expected in drawer takes off cash paid out', () => {
  assert.equal(D.expectedInDrawer(10000, 33000, 2500), 40500);
});

test('history CSV', () => {
  const csv = D.historyCsv([{ day: '2026-12-27', who: 'Ali, P', cur: 'OMR', total: 43950, float: 10000, paidOut: 0, expected: 33000, difference: 950 }], 3);
  assert.equal(csv.split('\n')[1], '2026-12-27,"Ali, P",OMR,43.950,10.000,0.000,33.000,0.950');
});
