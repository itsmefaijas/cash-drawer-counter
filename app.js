(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  var counts = {};
  function cfg() { return Drawer.CURRENCIES[$('cur').value]; }
  function m(minor) { var c = cfg(); return $('cur').value + ' ' + (minor / Math.pow(10, c.decimals)).toFixed(c.decimals); }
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
    var c = cfg(), r = Drawer.count(counts, toMinor($('expected').value), toMinor($('float').value));
    document.querySelectorAll('.den').forEach(function (row) { var v = +row.querySelector('input').dataset.v, n = Math.max(0, Math.floor(+counts[v] || 0)); row.lastChild.textContent = n ? m(v * n) : ''; });
    $('total').textContent = m(r.total) + ' · ' + r.pieces + ' pieces';
    $('sales').textContent = 'Cash sales after float: ' + m(r.cashSales);
    var hasExp = $('expected').value !== '';
    $('diff').className = r.status === 'balanced' ? 'ok' : 'bad';
    $('diff').textContent = !hasExp ? '' : r.status === 'balanced' ? '✓ Balanced' : (r.status === 'over' ? 'Over by ' : 'Short by ') + m(Math.abs(r.difference));
    var b = Drawer.breakdown(toMinor($('float').value), c.notes.concat(c.coins));
    $('keep').textContent = 'Keep for tomorrow\'s float: ' + Object.keys(b.pieces).sort(function (a, z) { return z - a; }).map(function (v) { return b.pieces[v] + ' × ' + Drawer.label(+v, c.decimals); }).join(', ');
    try { localStorage.setItem('cdc', JSON.stringify({ cur: $('cur').value, counts: counts, float: $('float').value, who: $('who').value })); } catch (_) {}
  }
  var s = {}; try { s = JSON.parse(localStorage.getItem('cdc') || '{}'); } catch (_) {}
  if (s.cur) $('cur').value = s.cur; if (s.counts) counts = s.counts; if (s.float) $('float').value = s.float; if (s.who) $('who').value = s.who;
  var t = new Date(); $('day').value = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  $('cur').onchange = function () { counts = {}; $('float').value = $('cur').value === 'OMR' ? 10 : 200; build(); };
  ['float', 'expected', 'who'].forEach(function (id) { $(id).addEventListener('input', update); });
  $('reset').onclick = function () { counts = {}; build(); };
  $('print').onclick = function () { window.print(); };
  build();
})();
