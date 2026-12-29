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
  /** currency name shown to people: RO for the Omani rial */
  function name(cur) { return cur === 'OMR' ? 'RO' : cur; }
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

  /**
   * Split what is in the drawer into tomorrow's float and the bank deposit,
   * using only the notes and coins actually counted. Small change stays in the float
   * and larger notes go to the bank, when the counted pieces allow it.
   * Returns { keep, deposit, keepTotal, depositTotal, short } (short > 0 when the float can't be made exactly).
   */
  function split(counts, floatMinor) {
    var have = {};
    Object.keys(counts || {}).forEach(function (v) { var n = Math.max(0, Math.floor(Number(counts[v]) || 0)); if (n) have[v] = n; });
    var values = Object.keys(have).map(Number).sort(function (a, b) { return a - b; });
    var target = Math.max(0, Number(floatMinor) || 0);
    function fill(order) {
      var left = target, keep = {};
      order.forEach(function (v) {
        var n = Math.min(have[v], Math.floor(left / v));
        if (n > 0) { keep[v] = n; left -= n * v; }
      });
      // Second pass from large to small to close any gap left by the first order.
      values.slice().reverse().forEach(function (v) {
        var n = Math.min(have[v] - (keep[v] || 0), Math.floor(left / v));
        if (n > 0) { keep[v] = (keep[v] || 0) + n; left -= n * v; }
      });
      return { keep: keep, left: left };
    }
    // Prefer keeping small change (a till needs it); fall back to large-first if that gets closer.
    var a = fill(values), b = fill(values.slice().reverse()), best = b.left < a.left ? b : a;
    var keep = best.keep, left = best.left;
    var deposit = {}, keepTotal = 0, depositTotal = 0;
    values.forEach(function (v) {
      var k = keep[v] || 0, d = have[v] - k;
      keepTotal += k * v; if (d) { deposit[v] = d; depositTotal += d * v; }
    });
    return { keep: keep, deposit: deposit, keepTotal: keepTotal, depositTotal: depositTotal, short: left };
  }

  /** Expected cash in the drawer: float + POS cash sales - cash paid out. */
  function expectedInDrawer(floatMinor, salesMinor, paidOutMinor) {
    return (Number(floatMinor) || 0) + (Number(salesMinor) || 0) - (Number(paidOutMinor) || 0);
  }

  /** Close-of-day history as CSV text. */
  function historyCsv(rows, decimals) {
    var f = function (x) { return (x / Math.pow(10, decimals)).toFixed(decimals); };
    var q = function (s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    return ['date,cashier,currency,counted,float,paid_out,expected_sales,difference'].concat((rows || []).map(function (r) {
      return [r.day, q(r.who), name(r.cur), f(r.total), f(r.float), f(r.paidOut || 0), f(r.expected), f(r.difference)].join(',');
    })).join('\n');
  }

  return { CURRENCIES: CURRENCIES, name: name, label: label, count: count, breakdown: breakdown, split: split, expectedInDrawer: expectedInDrawer, historyCsv: historyCsv };
});
