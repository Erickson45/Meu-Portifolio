/* Site em três idiomas, trocados na hora (sem recarregar a página).
   O português é o texto original do HTML e dos scripts; js/idioma-en.js e js/idioma-es.js são dicionários "português → tradução",
   baixados só quando alguém escolhe o idioma. Um observador traduz também o que os scripts escrevem depois (terminal, painéis, minigame).
   API: T(texto) traduz um texto solto (canvas, falas do mascote) · window.Idioma = { atual(), trocar('pt'|'en'|'es') } */
(function () {
  'use strict';
  var root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LANGS = { pt: 'pt-BR', en: 'en', es: 'es' }, ATTR = ['aria-label', 'alt', 'title', 'placeholder'];
  var lang = 'pt', dict = null, cache = new Map(), nodes = new WeakMap(), attrs = new WeakMap(), anim = null;
  window.IDIOMAS = window.IDIOMAS || {};

  /* ---------- tradução de um texto ---------- */
  function rule(s) {
    var R = dict._ || [], i, m; for (i = 0; i < R.length; i++) { m = s.match(R[i][0]); if (m) return s.replace(R[i][0], R[i][1]); } return null;
  }
  function piece(s) {
    if (dict[s] !== undefined) return dict[s];
    var r = rule(s); if (r !== null) return r;
    var m = s.match(/^([\s—▸:·✔]*)([\s\S]*?)([\s→↺:.]*)$/); return m && m[2] && dict[m[2]] !== undefined ? m[1] + dict[m[2]] + m[3] : null;
  }
  function row(l) {
    var k = l.trim(); if (!k) return l;
    var v = piece(k); if (v === null) return l;
    var a = l.length - l.trimStart().length, z = l.length - l.trimEnd().length;
    /* "~" no começo cola a tradução no texto anterior; colunas do terminal continuam alinhadas */
    if (v.charAt(0) === '~') { v = v.slice(1); a = 0; }
    if (z > 1) z = Math.max(1, l.trimEnd().length - a + z - v.length);
    return l.slice(0, a) + v + ' '.repeat(z);
  }
  function T(s) {
    if (!dict || typeof s !== 'string' || !s) return s;
    var c = cache.get(s); if (c !== undefined) return c;
    c = s.split('\n').map(row).join('\n'); if (cache.size > 3000) cache.clear(); cache.set(s, c); return c;
  }

  /* ---------- tradução da página ---------- */
  function text(n) {
    var r = nodes.get(n); if (!r || r.v !== n.nodeValue) { r = { o: n.nodeValue }; nodes.set(n, r); }
    r.v = T(r.o); if (n.nodeValue !== r.v) n.nodeValue = r.v;
  }
  function attr(e) {
    ATTR.forEach(function (a) {
      if (!e.hasAttribute(a)) return;
      var m = attrs.get(e) || {}, r = m[a], now = e.getAttribute(a); if (!r || r.v !== now) r = { o: now };
      r.v = T(r.o); if (now !== r.v) e.setAttribute(a, r.v); m[a] = r; attrs.set(e, m);
    });
  }
  function skip(e) { return e && e.closest && e.closest('script,style,[data-nt]'); }
  function apply(top) {
    if (top.nodeType === 3) { if (!skip(top.parentElement)) text(top); return; }
    if (top.nodeType !== 1 || skip(top)) return;
    attr(top); top.querySelectorAll('[aria-label],[alt],[title],[placeholder]').forEach(function (e) { if (!skip(e)) attr(e); });
    var w = document.createTreeWalker(top, 4), n; while ((n = w.nextNode())) if (n.nodeValue.trim() && !skip(n.parentElement)) text(n);
  }

  /* efeito de decodificação só no que está na tela */
  function stopAnim() { if (!anim) return; cancelAnimationFrame(anim.id); anim.list.forEach(function (x) { x.n.nodeValue = x.v; }); anim = null; }
  function decode() {
    var list = [], w = document.createTreeWalker(document.body, 4), n, CH = '01<>/{}[]#$%&*+=ABCDEFX';
    while ((n = w.nextNode()) && list.length < 90) {
      var r = nodes.get(n), p = n.parentElement; if (!r || r.v === r.o && lang !== 'pt' || !n.nodeValue.trim() || skip(p) || p.closest('#tout')) continue;
      var b = p.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight && b.width) list.push({ n: n, v: n.nodeValue });
    }
    var t0 = performance.now(); anim = { list: list, id: 0 };
    (function f(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / 520)); if (k === 1) { stopAnim(); return; }
      list.forEach(function (x) { var c = Math.floor(x.v.length * k), e = Math.min(x.v.length, c + 14), s = x.v.slice(0, c), i; for (i = c; i < e; i++) s += /\s/.test(x.v[i]) ? x.v[i] : CH[Math.floor(Math.random() * CH.length)]; x.n.nodeValue = s + x.v.slice(e); });
      anim.id = requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- troca ---------- */
  var btns = [].slice.call(document.querySelectorAll('.lang [data-lang]')), title = document.title, desc = document.querySelector('meta[name="description"]'), descPt = desc.content;
  function set(l, user) {
    stopAnim(); lang = l; dict = l === 'pt' ? null : window.IDIOMAS[l]; cache.clear();
    root.lang = LANGS[l]; document.title = T(title); desc.content = T(descPt);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l ? 'true' : 'false'); });
    apply(document.body); root.classList.remove('idl');
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
    if (user && !reduce) decode();
  }
  function load(l, user) {
    if (l === 'pt' || window.IDIOMAS[l]) { set(l, user); return; }
    var s = document.createElement('script'); s.src = 'js/idioma-' + l + '.js';
    s.onload = function () { if (want === l) set(l, user); }; s.onerror = function () { root.classList.remove('idl'); want = lang; };
    document.head.appendChild(s);
  }
  var want = 'pt';
  function trocar(l) {
    if (!LANGS[l] || l === want && l === lang) return;
    want = l; try { localStorage.setItem('idioma', l); } catch (e) { /* sem armazenamento */ }
    try { var u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(history.state, '', u); } catch (e) { /* endereço fica como está */ }
    load(l, true);
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { trocar(b.dataset.lang); }); });

  window.T = T; window.Idioma = { atual: function () { return lang; }, trocar: trocar };
  new MutationObserver(function (ms) {
    if (!dict) return;
    ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.isConnected) apply(n); }); });
  }).observe(document.body, { childList: true, subtree: true });

  want = LANGS[window.LANG0] ? window.LANG0 : 'pt';
  if (want !== 'pt') load(want, false);
})();
