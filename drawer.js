/* Cash drawer counting in integer minor units. Browser: window.Drawer. Node: require('./drawer.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Drawer = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // values in minor units (baisa / fils). Edit in the page if your drawer differs.
  var CURRENCIES = {
    OMR: { decimals: 3, notes: [50000, 20000, 10000, 5000, 1000, 500, 100], coins: [50, 25, 10, 5] },
    AED: { decimals: 2, notes: [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500], coins: [100, 50, 25] },
    SAR: { decimals: 2, notes: [50000, 20000, 10000, 5000, 1000, 500], coins: [200, 100, 50, 25, 10, 5] },
    QAR: { decimals: 2, notes: [50000, 20000, 10000, 5000, 1000, 500, 100], coins: [50, 25] }
  };
  function label(v, d) { var s = (v / Math.pow(10, d)).toFixed(d).replace(/\.?0+$/, ''); return s; }
  /** counts: { value(minor): count } -> totals */
  function count(counts, expectedMinor, floatMinor) {
    var total = 0, pieces = 0;
    Object.keys(counts).forEach(function (v) { var n = Math.max(0, Math.floor(Number(counts[v]) || 0)); total += Number(v) * n; pieces += n; });
    var exp = Number(expectedMinor) || 0, flt = Number(floatMinor) || 0;
    var cashSales = total - flt;
    return { total: total, pieces: pieces, cashSales: cashSales, difference: cashSales - exp, status: cashSales === exp ? 'balanced' : cashSales > exp ? 'over' : 'short' };
  }
  /** Fewest notes and coins to make an amount (greedy works for these currencies). */
  function breakdown(amount, values) {
    var out = {}, left = amount;
    values.slice().sort(function (a, b) { return b - a; }).forEach(function (v) { var n = Math.floor(left / v); if (n) { out[v] = n; left -= n * v; } });
    return { pieces: out, remainder: left };
  }
  return { CURRENCIES: CURRENCIES, label: label, count: count, breakdown: breakdown };
});
