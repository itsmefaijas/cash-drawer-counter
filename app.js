(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  var counts = {};
  function cfg() { return Drawer.CURRENCIES[$('cur').value]; }
  function m(minor) { var c = cfg(); return Drawer.name($('cur').value) + ' ' + (minor / Math.pow(10, c.decimals)).toFixed(c.decimals); }
  function toMinor(x) { return Math.round((Number(x) || 0) * Math.pow(10, cfg().decimals)); }
  function build() {
    var c = cfg();
    [['notes', c.notes], ['coins', c.coins]].forEach(function (g) {
      var box = $(g[0]); box.innerHTML = '';
      g[1].forEach(function (v) {
        var row = el('div', null, 'den'); row.appendChild(el('b', Drawer.label(v, c.decimals)));
        var inp = el('input'); inp.type = 'number'; inp.min = 0; inp.step = 1; inp.inputMode = 'numeric'; inp.value = counts[v] || ''; inp.setAttribute('aria-label', Drawer.label(v, c.decimals) + ' count'); inp.dataset.v = v;
        var sub = el('span', '');
        inp.oninput = function () { counts[v] = inp.value; update(); };
        row.appendChild(inp); row.appendChild(sub); box.appendChild(row);
      });
    });
    update();
  }
  function update() {
    var c = cfg(), r = Drawer.count(counts, toMinor($('expected').value) - toMinor($('paidOut').value), toMinor($('float').value));
    last = r;
    document.querySelectorAll('.den').forEach(function (row) { var v = +row.querySelector('input').dataset.v, n = Math.max(0, Math.floor(+counts[v] || 0)); row.lastChild.textContent = n ? m(v * n) : ''; });
    $('total').textContent = m(r.total) + ' · ' + r.pieces + ' pieces';
    $('sales').textContent = 'Cash sales after float: ' + m(r.cashSales) + ($('paidOut').value ? ' · Expected after paid out: ' + m(toMinor($('expected').value) - toMinor($('paidOut').value)) : '');
    var hasExp = $('expected').value !== '';
    $('diff').className = r.status === 'balanced' ? 'ok' : 'bad';
    $('diff').textContent = !hasExp ? '' : r.status === 'balanced' ? '✓ Balanced' : (r.status === 'over' ? 'Over by ' : 'Short by ') + m(Math.abs(r.difference));
    var b = Drawer.breakdown(toMinor($('float').value), c.notes.concat(c.coins));
    $('keep').textContent = 'Keep for tomorrow\'s float: ' + Object.keys(b.pieces).sort(function (a, z) { return z - a; }).map(function (v) { return b.pieces[v] + ' × ' + Drawer.label(+v, c.decimals); }).join(', ');
    var sp = Drawer.split(counts, toMinor($('float').value));
    $('split').hidden = r.total === 0;
    $('keepTotal').textContent = m(sp.keepTotal); $('depTotal').textContent = m(sp.depositTotal);
    [['keepList', sp.keep], ['depList', sp.deposit]].forEach(function (g) {
      var ul = $(g[0]); ul.innerHTML = '';
      Object.keys(g[1]).map(Number).sort(function (a, z) { return z - a; }).forEach(function (v) { ul.appendChild(el('li', g[1][v] + ' × ' + Drawer.label(v, c.decimals) + ' = ' + m(g[1][v] * v))); });
    });
    $('splitNote').hidden = !(r.total > 0 && sp.short > 0);
    $('splitNote').textContent = 'The counted pieces can\'t make the float exactly. The drawer keeps ' + m(sp.keepTotal) + ', ' + m(sp.short) + ' less than the float. Change a large note to fix this.';
    try { localStorage.setItem('cdc', JSON.stringify({ cur: $('cur').value, counts: counts, float: $('float').value, who: $('who').value, paidOut: $('paidOut').value })); } catch (_) {}
  }
  var last = null, hist = [];
  try { hist = JSON.parse(localStorage.getItem('cdc-history') || '[]'); } catch (_) { hist = []; }
  function saveHist() { try { localStorage.setItem('cdc-history', JSON.stringify(hist)); } catch (_) {} }
  function fmtH(h, minor) { var d = Drawer.CURRENCIES[h.cur].decimals; return Drawer.name(h.cur) + ' ' + (minor / Math.pow(10, d)).toFixed(d); }
  function renderHist() {
    var tb = $('hist').tBodies[0]; tb.innerHTML = '';
    hist.slice().reverse().forEach(function (h) {
      var tr = el('tr');
      [h.day, h.who || '', fmtH(h, h.total)].forEach(function (v) { tr.appendChild(el('td', v)); });
      tr.appendChild(el('td', h.difference === 0 ? 'Balanced' : (h.difference > 0 ? '+' : '−') + fmtH(h, Math.abs(h.difference)), h.difference === 0 ? 'ok' : 'bad'));
      var td = el('td'), x = el('button', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Delete close of ' + h.day);
      x.onclick = function () { hist.splice(hist.indexOf(h), 1); saveHist(); renderHist(); };
      td.appendChild(x); tr.appendChild(td); tb.appendChild(tr);
    });
    $('hist').hidden = !hist.length; $('histEmpty').hidden = !!hist.length;
  }
  var s = {}; try { s = JSON.parse(localStorage.getItem('cdc') || '{}'); } catch (_) {}
  if (s.cur) $('cur').value = s.cur; if (s.counts) counts = s.counts; if (s.float) $('float').value = s.float; if (s.who) $('who').value = s.who;
  var t = new Date(); $('day').value = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  $('cur').onchange = function () { counts = {}; $('float').value = $('cur').value === 'OMR' ? 10 : 200; build(); };
  if (s.paidOut) $('paidOut').value = s.paidOut;
  ['float', 'expected', 'who', 'paidOut'].forEach(function (id) { $(id).addEventListener('input', update); });
  $('reset').onclick = function () { counts = {}; build(); };
  $('print').onclick = function () { window.print(); };
  $('saveClose').onclick = function () {
    if (!last || !last.total) { $('msg').textContent = 'Count the drawer first.'; return; }
    hist.push({ day: $('day').value, who: $('who').value, cur: $('cur').value, total: last.total, float: toMinor($('float').value),
      paidOut: toMinor($('paidOut').value), expected: toMinor($('expected').value), difference: last.difference });
    saveHist(); renderHist(); $('msg').textContent = 'Saved the close for ' + $('day').value + '.';
  };
  $('histCsv').onclick = function () {
    if (!hist.length) return;
    var d = Drawer.CURRENCIES[hist[0].cur].decimals, a = el('a');
    a.href = URL.createObjectURL(new Blob([Drawer.historyCsv(hist, d)], { type: 'text/csv' })); a.download = 'cash-closes.csv'; a.click();
  };
  $('histClear').onclick = function () { if (window.confirm('Delete all saved closes on this device?')) { hist = []; saveHist(); renderHist(); } };
  build();
  renderHist();
})();
