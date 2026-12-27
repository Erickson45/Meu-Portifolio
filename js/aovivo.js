/* "Atlas ao vivo": simulação com dados inventados. O visitante derruba um servidor, os alertas voam para o Atlas,
   viram um incidente só, a A.I.D.A. explica a causa e a correção devolve tudo ao verde.
   API: window.AoVivo.derrubar('db'|'sw'|'web'|'api'|'k8s'|'mq') */
(function () {
  'use strict';
  var st = document.getElementById('avs'), cv = document.getElementById('avc'), panel = document.getElementById('avp'), feed = document.getElementById('avf');
  if (!st || !cv || !panel || !feed) return;
  var ctx = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function m(t) { if (window.Mascote) window.Mascote.say(t); }

  /* posição em % do palco: [x, y no computador, x, y no celular] */
  var POS = { sw: [12, 50, 50, 10], web: [34, 17, 17, 33], api: [34, 50, 50, 33], k8s: [34, 83, 83, 33], db: [57, 24, 28, 57], mq: [57, 76, 72, 57], core: [85, 50, 50, 85] };
  var LINKS = [['sw', 'web'], ['sw', 'api'], ['sw', 'k8s'], ['web', 'api'], ['api', 'db'], ['api', 'mq'], ['k8s', 'mq']];
  var HOST = { sw: 'sw-core', web: 'web-01', api: 'api-01', k8s: 'k8s-node-2', db: 'db-01', mq: 'mq-01' };
  /* textos dos alertas em inglês, como saem do Zabbix */
  var TXT = {
    sw: ['Unavailable by ICMP ping', 'Interface Gi0/1: link down', 'No SNMP data collection'],
    web: ['HTTP 502 Bad Gateway', 'Response time > 5s', 'Web scenario "login" failed'],
    api: ['High error rate (5xx)', 'p99 latency > 2s', 'Health check failed'],
    k8s: ['Node NotReady', 'Pod CrashLoopBackOff', 'Memory pressure'],
    db: ['Connection refused :5432', 'Disk space is critically low', 'Too many connections'],
    mq: ['Queue depth > 10k', 'No active consumers', 'Unacked messages rising']
  };
  var CASE = {
    db: { hit: ['db', 'api', 'web', 'mq'], n: 164, pop: 'POP-014', why: 'O disco do db-01 encheu e o PostgreSQL parou de aceitar escrita.', ev: 'O db-01 foi o primeiro a alertar. A API só caiu 4 segundos depois.', fix: 'Limpar os logs antigos e reiniciar o PostgreSQL.', own: ['Disk space is critically low', 'Connection refused :5432'] },
    sw: { hit: ['sw', 'web', 'api', 'k8s', 'db', 'mq'], n: 312, pop: 'POP-003', why: 'O switch sw-core caiu. Os servidores estão bem, só ficaram sem rede.', ev: 'Todos os servidores perderam o ping no mesmo segundo.', fix: 'Virar o tráfego para o switch reserva e acionar o fornecedor.' },
    web: { hit: ['web'], n: 23, pop: 'POP-021', why: 'O certificado SSL do web-01 venceu à meia-noite.', ev: 'A API responde normal. Só o HTTPS falha.', fix: 'Renovar o certificado e recarregar o Nginx.', own: ['SSL certificate expired', 'HTTPS handshake failed'] },
    api: { hit: ['api', 'web', 'mq'], n: 88, pop: 'POP-009', why: 'A api-01 está vazando memória desde o último deploy.', ev: 'O consumo de memória só sobe desde a versão 2.8.1.', fix: 'Voltar para a versão anterior e reiniciar a API.', own: ['High memory utilization', 'High error rate (5xx)'] },
    k8s: { hit: ['k8s', 'mq', 'api'], n: 121, pop: 'POP-017', why: 'O k8s-node-2 ficou sem memória e derrubou os workers.', ev: 'Os pods em CrashLoop estão todos nesse nó.', fix: 'Esvaziar o nó e mover os pods para os outros.' },
    mq: { hit: ['mq', 'k8s', 'api'], n: 97, pop: 'POP-011', why: 'A fila do RabbitMQ travou: entra mensagem, mas ninguém consome.', ev: 'Os consumidores caíram de 12 para 0.', fix: 'Reiniciar os consumidores e acompanhar a fila baixar.', own: ['No active consumers', 'Queue depth > 10k'] }
  };
  var STEPS = [['Alertas chegando', 'todos caem no Atlas ao mesmo tempo'], ['Tudo num incidente só', 'os repetidos e os efeitos foram agrupados'], ['Chamado com dono', 'foi para quem tinha menos alertas na tela'], ['Diagnóstico da A.I.D.A.', 'IA local, lendo os procedimentos do time']];

  var btn = {}; [].forEach.call(st.querySelectorAll('[data-h]'), function (b) { btn[b.getAttribute('data-h')] = b; });
  var core = document.getElementById('avk'), nA = document.getElementById('ava'), nI = document.getElementById('avi'), clk = document.getElementById('avt');
  var phase = 'idle', cur = null, step = -1, got = 0, timers = [], simV = 0, simTo = 0;
  function later(f, ms) { timers.push(setTimeout(f, reduce ? Math.min(ms, 60) : ms)); }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  function state(k, s) { btn[k].classList.remove('dn', 'wr'); if (s) btn[k].classList.add(s); }

  /* ---------- painel ---------- */
  var QUIET = '<div class="no">Nenhum alerta agora. Aproveita o silêncio.</div>';
  function idle() {
    panel.innerHTML = '<h4>Tudo verde. Por enquanto.</h4><p>Clique em qualquer servidor para derrubar e veja o Atlas trabalhar.</p><button type="button" class="btn sm" data-a="db">Derrubar o banco de dados</button>';
  }
  function steps() {
    var h = '<ol class="avl">' + STEPS.map(function (s, i) {
      var c = i < step ? 'ok' : i === step ? 'on' : '';
      return '<li class="' + c + '"><b>' + s[0] + '</b>' + (i <= step ? '<span>' + s[1] + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
    panel.innerHTML = h;
  }
  function diag() {
    var c = CASE[cur];
    panel.innerHTML = '<p class="lab">Diagnóstico da A.I.D.A.</p><dl class="avd"><dt>Causa provável</dt><dd class="big">' + c.why + '</dd><dt>Como ela sabe</dt><dd>' + c.ev + '</dd><dt>O que fazer</dt><dd>' + c.fix + ' <span class="pop">' + c.pop + '</span></dd></dl><button type="button" class="btn sm" data-a="fix">Aplicar a correção</button>';
  }
  function done() {
    panel.innerHTML = '<h4>Resolvido. Todo mundo volta a dormir.</h4><p><b>' + CASE[cur].n + '</b> alertas eram <b>1</b> problema só. Sem o Atlas, alguém teria que ler um por um, no meio da madrugada.</p><button type="button" class="btn sm" data-a="new">Derrubar outro servidor</button>';
  }
  function nums() { nA.textContent = got; nI.textContent = step >= 1 && phase !== 'idle' ? '1' : '0'; }
  function clock() { var s = Math.round(simV); clk.textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }

  function alertLine(k) {
    var pool = k === cur && CASE[k].own || (cur === 'sw' && k !== 'sw' ? ['Unavailable by ICMP ping'] : TXT[k]);
    var d = document.createElement('div'); d.innerHTML = '<i></i><b>' + HOST[k] + '</b> <span>' + pool[Math.floor(Math.random() * pool.length)] + '</span>';
    if (k !== cur) d.className = 'wr';
    if (feed.querySelector('.no')) feed.innerHTML = '';
    feed.insertBefore(d, feed.firstChild); while (feed.children.length > 5) feed.removeChild(feed.lastChild);
  }

  /* ---------- roteiro ---------- */
  function clear() {
    stop(); phase = 'idle'; cur = null; step = -1; got = 0; simV = simTo = 0; dots = []; rings = []; feed.innerHTML = QUIET;
    Object.keys(btn).forEach(function (k) { state(k, ''); btn[k].disabled = false; }); core.classList.remove('hot', 'ok'); st.classList.remove('shake'); nums(); clock();
  }
  function crash(k) {
    if (!CASE[k] || phase !== 'idle' && phase !== 'done') return;
    clear(); cur = k; phase = 'run'; step = 0; var c = CASE[k];
    Object.keys(btn).forEach(function (x) { btn[x].disabled = true; });
    state(k, 'dn'); ring(k, '248,113,113'); if (!reduce) { void st.offsetWidth; st.classList.add('shake'); }
    core.classList.add('hot'); steps(); simTo = 9; wake();
    m('Ôxe, tu derrubou o servidor! Calma, que o Atlas resolve. 😱');
    c.hit.forEach(function (x, i) { if (i) later(function () { state(x, 'wr'); ring(x, '251,146,60'); }, 450 + i * 330); });
    /* alertas: cada bolinha vale um punhado deles */
    var T = 3000, N = reduce ? 5 : Math.min(60, 18 + Math.round(c.n / 5));
    for (var i = 0; i < N; i++) (function (i) {
      later(function () {
        var live = Math.max(1, Math.min(c.hit.length, 1 + Math.floor((i / N * T - 450) / 330 + 1))), x = Math.random() < .3 ? k : c.hit[Math.floor(Math.random() * live)];
        got = Math.round(c.n * (i + 1) / N); nums(); send(x, x === k ? '#F87171' : '#FB923C'); if (i % 3 === 0 || reduce) alertLine(x);
      }, 250 + i / N * T);
    })(i);
    later(function () { step = 1; steps(); nums(); simTo = 14; dots.forEach(function (d) { d.fall = 1; }); }, 4300);
    later(function () { ring('core', '34,211,238'); }, 4900);
    later(function () { step = 2; steps(); simTo = 21; }, 5900);
    later(function () { step = 3; steps(); simTo = 112; }, 7100);
    later(function () { phase = 'diag'; simV = simTo; clock(); diag(); ring('core', '139,92,246'); }, 9600);
  }
  function fix() {
    if (phase !== 'diag') return;
    phase = 'heal'; panel.innerHTML = '<ol class="avl"><li class="on"><b>Aplicando a correção…</b><span>os servidores voltam um por um</span></li></ol>'; ring('core', '52,211,153'); wake();
    var c = CASE[cur]; c.hit.forEach(function (x, i) { later(function () { state(x, ''); ring(x, '52,211,153'); }, 350 + i * 260); });
    later(function () {
      phase = 'done'; core.classList.remove('hot'); core.classList.add('ok'); Object.keys(btn).forEach(function (x) { btn[x].disabled = false; }); done();
      m('Tá vendo? Um monte de alerta e era um problema só. Foi pra isso que eu criei o Atlas! 💜');
    }, 700 + c.hit.length * 260);
  }
  st.addEventListener('click', function (e) { var b = e.target.closest('[data-h]'); if (b) crash(b.getAttribute('data-h')); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'fix') fix(); else if (a === 'new') { clear(); idle(); } else crash(a);
    panel.focus({ preventScroll: true });
  });

  /* ---------- desenho ---------- */
  var W = 0, H = 0, P = {}, dots = [], rings = [], on = false, raf = 0, last = 0, clockT = 0;
  function layout() {
    var d = Math.min(devicePixelRatio || 1, 2), i; W = st.clientWidth; H = st.clientHeight; i = W < 560 ? 2 : 0;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    Object.keys(POS).forEach(function (k) { P[k] = [POS[k][i] * W / 100, POS[k][i + 1] * H / 100]; var e = k === 'core' ? core : btn[k]; e.style.left = P[k][0] + 'px'; e.style.top = P[k][1] + 'px'; });
    draw(0);
  }
  function ring(k, c) { if (!reduce) rings.push({ k: k, c: c, t: 0 }); }
  function send(k, c) { if (!reduce) dots.push({ k: k, c: c, t: 0, v: 1.1 + Math.random() * .5, b: (Math.random() - .5) * 120, a: Math.random() * 6.28, r: 48 + Math.random() * 26, w: 1.4 + Math.random() * 1.2 }); }
  function draw(dt) {
    var t = performance.now() / 1000; ctx.clearRect(0, 0, W, H);
    LINKS.forEach(function (l, i) {
      var a = P[l[0]], b = P[l[1]], bad = btn[l[0]].className.match(/dn|wr/) && btn[l[1]].className.match(/dn|wr/);
      ctx.strokeStyle = bad ? 'rgba(248,113,113,.55)' : 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (reduce || bad) return; var k = (t * .28 + i * .31) % 1; ctx.fillStyle = 'rgba(52,211,153,.9)'; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 2, 0, 6.283); ctx.fill();
    });
    var o = P.core; ['db', 'api', 'mq'].forEach(function (k) { ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(139,92,246,.35)'; ctx.beginPath(); ctx.moveTo(P[k][0], P[k][1]); ctx.lineTo(o[0], o[1]); ctx.stroke(); }); ctx.setLineDash([]);
    rings = rings.filter(function (r) { r.t += dt * 1.1; if (r.t >= 1) return false; var p = P[r.k]; ctx.strokeStyle = 'rgba(' + r.c + ',' + (.75 * (1 - r.t)) + ')'; ctx.lineWidth = 3 * (1 - r.t) + .5; ctx.beginPath(); ctx.arc(p[0], p[1], 26 + r.t * (r.k === 'core' ? 230 : 110), 0, 6.283); ctx.stroke(); return true; });
    dots = dots.filter(function (d) {
      var p = P[d.k], x, y; d.a += d.w * dt;
      if (d.fall) d.r -= dt * 95; if (d.r <= 0) return false;
      var ex = o[0] + Math.cos(d.a) * d.r, ey = o[1] + Math.sin(d.a) * d.r * .8;
      if (d.t < 1) { d.t = Math.min(1, d.t + d.v * dt); var e = d.t * d.t * (3 - 2 * d.t), s = Math.sin(Math.PI * e) * d.b; x = p[0] + (ex - p[0]) * e; y = p[1] + (ey - p[1]) * e + s; } else { x = ex; y = ey; }
      ctx.globalAlpha = .22; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill(); return true;
    });
  }
  function frame(n) {
    raf = 0; var dt = Math.min(.05, (n - last) / 1000 || 0); last = n;
    if (simV < simTo) { simV = Math.min(simTo, simV + dt * (simTo > 100 ? 38 : 4)); if (n - clockT > 90) { clockT = n; clock(); } }
    draw(dt); wake();
  }
  function wake() { if (reduce) { simV = simTo; clock(); draw(0); return; } if (on && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', wake);
  feed.innerHTML = QUIET; idle(); nums(); clock();
  (window.quandoOcioso || function (f) { setTimeout(f, 1500); })(function () {
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(st); else { addEventListener('resize', layout); layout(); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) last = performance.now(); wake(); }).observe(st); else { on = true; wake(); }
  });
  window.AoVivo = { derrubar: function (k) { if (phase === 'diag') clear(); crash(k || Object.keys(CASE)[Math.floor(Math.random() * 6)]); } };
})();
