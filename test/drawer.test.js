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
