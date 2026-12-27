/* Globo "De onde eu venho": canvas 2D puro, sem biblioteca e sem baixar mapa.
   Quatro paradas: mundo → Rio Grande do Norte (torres) → São Miguel (pixel art) → onde eu trabalho.
   - os continentes são polígonos simplificados desenhados à mão e viram pontos de luz
   - mostra só a cidade, nunca um endereço; torres e cenas são ilustrativas
   - só anima quando está na tela, e respeita prefers-reduced-motion */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('glcv'), box = $('glw');
  if (!cv || !box) return;
  var cx = cv.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAD = Math.PI / 180, SM = [-38.5, -6.21], SP = [-46.63, -23.55];

  /* ---------- mapa ---------- */
  var RN = [-37.25,-4.83,-37.13,-4.95,-36.85,-5.05,-36.63,-5.1,-36.3,-5.09,-36.04,-5.06,-35.7,-5.12,-35.46,-5.2,-35.26,-5.5,-35.2,-5.79,-35.1,-6.05,-35.03,-6.2,-34.97,-6.37,-34.97,-6.49,
    -35.2,-6.45,-35.45,-6.5,-35.7,-6.42,-35.95,-6.46,-36.1,-6.42,-36.25,-6.3,-36.3,-6.55,-36.5,-6.6,-36.55,-6.8,-36.72,-6.94,-36.95,-6.92,-37.05,-6.75,-37.2,-6.8,-37.45,-6.7,-37.5,-6.45,-37.25,-6.4,-37.2,-6.1,-37.5,-6.03,-37.75,-6.15,-37.8,-6.4,-38.0,-6.46,-38.2,-6.4,-38.4,-6.42,-38.6,-6.42,-38.62,-6.25,-38.55,-6.1,-38.4,-6.06,-38.22,-6.02,-38.08,-5.88,-38.05,-5.65,-37.9,-5.5,-37.75,-5.25,-37.6,-5.05];
  var LAND = [
    /* América do Norte e Central */
    [-168,66,-162,70,-150,71,-135,69,-125,70,-115,68,-108,68,-96,68,-94,72,-85,69,-82,67,-87,64,-94,61,-94,58,-88,56.5,-82,55,-80,51.5,-79,54,-77,57,-78,62,-73,62,-69,59,-65,60,-61,56,-56,52,-60,50,-66,50,-64,48,-61,46,-66,44,-70,43,-70,41.5,-74,40,-76,37,-76,35,-81,31.5,-80,27,-80.5,25.3,-82,27,-83,30,-89,30,-94,29.5,-97,27.5,-97.5,22,-95,18.5,-91,18.5,-90,21,-87,21.5,-88,16,-83.5,15,-83.5,11,-81,9,-79,9.5,-77.5,8.5,-79.5,7.5,-83,8.3,-86,11,-88,13,-94,16,-99,16.7,-105,20,-106,23,-109,26,-112.5,30,-114.7,31.5,-112,27,-109.5,23,-112,25,-115,29,-117,32.5,-120.5,34.5,-124,39,-124,46,-123,49,-128,51.5,-131,55,-136,58.5,-144,60,-151,60,-157,57.5,-163,55,-158,59,-165,61.5,-165,64],
    [-73,78,-60,82,-35,83.5,-20,81,-19,76,-22,71,-32,68,-40,65,-43,60,-49,62,-53,67,-54,70,-58,75,-68,76],
    [-80,73,-72,71,-62,66.5,-65,62.5,-72,64.5,-73,67.5,-88,71,-88,73.5],[-117,73,-105,73,-102,69.5,-115,69],[-124,74,-120,71,-116,73],[-92,81,-75,83,-63,82.5,-78,77,-88,77],[-59,51,-55.5,51.5,-53,47,-59,47.7],
    [-85,22,-80,23,-74.5,20.2,-78,20],[-74.3,18.5,-73,20,-68.5,18.6,-71.5,17.8],
    /* América do Sul */
    [-77.5,8.5,-75.5,10.6,-72,12.2,-71,11,-68,11.5,-64,10.4,-61.5,10.5,-60,8.5,-57,6,-52,5,-50,1.5,-50.5,0,-48,-0.8,-44.5,-2.3,-41.5,-2.9,-39.8,-2.9,-38.5,-3.75,-37.6,-4.6,-37.25,-4.83,-36.63,-5.1,-36.04,-5.06,-35.46,-5.2,-35.2,-5.79,-34.97,-6.4,-34.8,-7.2,-34.9,-8.2,-35.3,-9.3,-36.5,-10.6,-37.6,-12,-38.6,-13.1,-39,-15,-39.2,-17.5,-40,-20,-41,-22,-43,-23,-45,-23.6,-46.6,-24.4,-48.6,-26,-48.7,-28.5,-50.5,-30.8,-53.5,-34,-56,-34.9,-58.3,-34,-57,-36.4,-58,-38.2,-62,-39,-65,-41,-63.8,-42.7,-65.5,-45,-67.5,-46.2,-65.8,-47.8,-69,-50.5,-68.4,-52.4,-65.3,-54.8,-68.5,-55.4,-72,-54,-75,-51,-75.5,-46.5,-73,-42,-73.5,-37.5,-71.5,-32.5,-70.4,-25,-70.2,-18.5,-75.8,-14.8,-79,-8.2,-81.2,-5.8,-80,-3.2,-81,-2,-80,0.8,-78,2.6,-77.2,4.5],
    /* África e Madagascar */
    [-6,35.8,3,36.9,10.5,37.3,11,33.5,15,32.4,20,30.8,22,32.8,29,30.9,32.4,31.2,33,28.5,35.5,24,37.2,20.5,39.3,15.6,43,12,51.2,11.9,48,4.5,42,-1.5,39,-5,40.6,-11,40.5,-15.5,35,-20,35.4,-24,32.8,-26,31,-29.8,27,-33.6,20,-34.8,18.3,-33.5,15,-27,14.4,-22.5,11.8,-17,13.7,-11,12.2,-5.9,9,-0.8,9.6,3.8,6,4.3,3,6.3,-3,5,-7.6,4.4,-13,8.8,-17,14.6,-16.3,19.5,-17,21.5,-13,27.6,-9.8,30.5,-6.5,34],
    [44,-20,44.5,-16.2,49.2,-12.1,50.4,-15.6,47.2,-24.9,44.3,-25],
    /* Europa e Ásia */
    [-9,43,-1.5,43.5,-1.3,46,-4.6,48.4,1.6,50.9,4.5,52.5,8.5,54,8.2,57,10.7,57.6,10,54.6,14,54,19.5,54.5,21.2,57,24.3,57.5,23.5,59.2,29.5,60,23,60,21.4,61.5,25.2,65,22,65.8,17.3,62,18.8,60,16.5,57,14.2,55.4,12.8,56,11,59,7,58.1,5,60.5,6,62.6,12,66,16,69,25,71,31,70.3,41,67.5,40,66.2,34,66.7,37,64.2,40.5,64.7,44,66,44,68.3,54,68.5,61,69.5,68,68.5,67,71.5,73,73,73.5,68,75,72.5,87,75,104,77.6,113,74,129,71.5,140,72.5,160,69.7,170,69,180,68.7,180,65,177.5,62.6,170,60,163.5,59.5,162.5,56,157,51,156,57,163,62,155,59.4,143,59.3,135.3,54.7,141,53,140,48.5,135,43.4,130.6,42.4,127.6,39.6,129.4,36.5,126.5,34.4,126,37.5,121.3,38.9,121.5,40.8,117.8,39,122,37.2,119.3,35,121.8,31.5,121,28,116.5,23,110,20.8,108,21.5,105.8,18.8,109.2,12.5,105,8.7,104.9,10.5,100.8,13.4,99.3,10,103.4,3.5,103.8,1.4,101,3,98.5,8.2,98.5,13,97.5,16.6,94.3,16,92,21,89,21.8,86.8,20.4,80.3,15.5,80,11,77.6,8.1,74.8,12.8,72.8,19,72.6,21.3,69,22.3,66.7,25.2,57.4,25.6,56.4,27,50.3,29.9,48,30,50.2,26.5,51.5,25.4,56.3,26.2,59.8,22.4,55.3,17.4,45,12.8,42.7,15.5,39,21,35,28,34.3,31.3,36,36.5,30.5,36.5,27.3,37.2,26.5,39.6,29.2,41.2,35,42,41,41.2,37,45.2,33.5,46.2,33.5,44.6,30.7,46.5,28.2,43.7,28.8,41.3,24,40.8,23.5,38,22.6,36.5,19.4,41.4,13.8,45.5,12.4,44.5,18.4,40.3,16,38,12.4,44,8.8,44.4,3.2,43.2,3.1,41.8,-0.3,39.4,-2,36.8,-5.5,36.1,-9,37.1,-9.4,39],
    [-5.5,50.1,1.3,51.2,1.6,52.8,-1.8,55.5,-2,57.6,-4.8,58.5,-5.8,56.5,-3,54,-4.5,53],[-10,51.6,-6.2,52.3,-6,54.6,-8.3,55.1,-10,54],[-24,65.5,-22,64,-18.5,63.4,-13.8,64.8,-16,66.4],[12.5,37.8,15.5,38.2,15.1,36.8],[8.3,39.2,9.5,41.2,9.6,39.2],
    [130,31.2,131.8,33.5,135.5,33.6,140,35.2,141.8,39.5,140.4,41.3,139.6,38.5,136.5,36.8,131,34.3],[140.2,42,141.6,45.3,145.3,43.6,143,42.1],[142,46.2,142.8,54,144.4,49],
    [95.4,5.5,98.8,3.7,104,-1.5,105.8,-5.7,102.5,-4,98.5,1.6],[109,1.6,113,3.2,116.8,6.8,119,5,117.6,1,116,-3.8,110.4,-2.9],[105.3,-6.7,108.6,-6.7,114.4,-7.7,114.3,-8.7,106.5,-7.4],[119.5,-5.3,121,-2.7,123,-5.2,123.2,-0.9,125,1.5,120.2,0.8,119,-3.3],
    [131,-0.9,135,-3.2,138,-1.7,144.5,-3.8,150.6,-10.4,143,-9,138.2,-8.3,132.8,-4],[120.5,18.3,122.2,18.4,121.5,14.2,124,12.8,120.7,13.8],[122.2,7.5,125.6,9.7,126.3,7,125.3,5.8],[80,9.6,81.8,7.2,80.4,6],[120.2,23,121.7,25,120.8,22],
    /* Oceania */
    [114,-22,117,-20.6,122.3,-18,126,-14.2,130.3,-11.6,132.7,-11.4,136.8,-12.2,135.6,-14.8,139.5,-17.5,141,-16,142.4,-10.8,145.3,-15,149.2,-21,153,-25.5,153.4,-29,150,-37.3,146.4,-39,143.5,-38.7,140,-37.4,137.8,-33.5,135.5,-34.8,131.2,-31.5,124,-33.2,118,-35,115.2,-34.2,115.6,-31.5],
    [144.8,-40.8,148.2,-40.9,147,-43.6],[172.8,-34.5,175.8,-36.8,178.3,-37.8,175.3,-41.5,174,-39.3],[172.7,-40.6,174.2,-41.8,170.8,-45.8,168.5,-46.6,166.6,-45.8]
  ];
  var CASPIO = [47,45,51,47,53,45,52.5,41.5,54,37,49.5,37.3,48.8,41];
  function inside(p, x, y) {
    var c = false, n = p.length;
    for (var i = 0, j = n - 2; i < n; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
    }
    return c;
  }
  function land(x, y) {
    if (y < -71) return !(y > -78 && ((x > 160 || x < -150) || (x > -62 && x < -30)));
    if (inside(CASPIO, x, y)) return false;
    for (var i = 0; i < LAND.length; i++) if (inside(LAND[i], x, y)) return true;
    return false;
  }
  function vec(lon, lat) { var a = lat * RAD, o = lon * RAD; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; }

  var DOTS = [], FINE = [], TOW = [], ready = false;
  function build() {
    var la, lo, st, v;
    for (la = -84; la <= 83; la += 1.7) { st = 1.7 / Math.max(.12, Math.cos(la * RAD)); for (lo = -180; lo < 180; lo += st) if (land(lo, la)) { v = vec(lo, la); DOTS.push(v[0], v[1], v[2]); } }
    for (la = -10.4; la <= -2.6; la += .13) for (lo = -43; lo <= -34; lo += .13) if (land(lo, la)) { v = vec(lo, la); FINE.push([v, inside(RN, lo, la)]); }
    /* torres ilustrativas, sempre nas mesmas posições */
    var s = 7; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    while (TOW.length < 46) { lo = -38.6 + rnd() * 3.7; la = -7 + rnd() * 2.2; if (inside(RN, lo, la) && Math.hypot(lo - SM[0], la - SM[1]) > .25 && TOW.every(function (t) { return Math.hypot(t.lo - lo, t.la - la) > .24; })) TOW.push({ lo: lo, la: la, v: vec(lo, la), r: rnd(), bad: TOW.length % 15 === 6 }); }
    ready = true;
  }

  /* ---------- câmera e paradas ---------- */
  var W = 0, H = 0, D = 1, base = 200;
  var cam = { lon: -20, lat: 12, z: 1 }, from = null, to = null, tw = 1, twT = 0, twD = 1;
  var stage = 0, mix = 0, stageT = 0, freeT = -1e9, drag = null, on = false, looping = false, clock = 0;
  function view(i) { return [{ lon: -44, lat: -4, z: 1 }, { lon: -36.75, lat: -5.95, z: Math.min(W * .84 / (3.7 * RAD) * (W > 900 ? .82 : 1), H * .56 / (2.2 * RAD)) / base }, { lon: SM[0], lat: SM[1], z: 160 }, { lon: SM[0], lat: SM[1], z: 160 }][i]; }
  function ease(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  var P = [0, 0, 0], R = 1, CX = 0, CY = 0, sL, cL, sB, cB;
  function setCam() { R = base * cam.z; CX = W / 2 + (W > 900 ? W * (.17 * clamp(2 - cam.z) + .11 * clamp((cam.z - 2) / 4)) : 0); CY = H / 2 - (W > 760 ? H * .09 * clamp((cam.z - 2) / 4) : 0); sL = Math.sin(cam.lon * RAD); cL = Math.cos(cam.lon * RAD); sB = Math.sin(cam.lat * RAD); cB = Math.cos(cam.lat * RAD); }
  function proj(x, y, z) { var a = x * cL - z * sL, b = x * sL + z * cL; P[0] = CX + a * R; P[1] = CY - (y * cB - b * sB) * R; P[2] = y * sB + b * cB; return P; }

  /* ---------- globo ---------- */
  function drawGlobe(t) {
    var i, p, a, g, far = clamp((cam.z - 2) / 5), near = 1 - far, b;
    if (near > 0) {
      g = cx.createRadialGradient(CX, CY, R * .82, CX, CY, R * 1.28);
      g.addColorStop(0, 'rgba(34,211,238,0)'); g.addColorStop(.38, 'rgba(34,211,238,' + .2 * near + ')'); g.addColorStop(.46, 'rgba(96,165,250,' + .13 * near + ')'); g.addColorStop(1, 'rgba(139,92,246,0)');
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      g = cx.createRadialGradient(CX - R * .4, CY - R * .45, R * .1, CX, CY, R);
      g.addColorStop(0, 'rgba(24,52,88,' + near + ')'); g.addColorStop(.7, 'rgba(9,18,36,' + near + ')'); g.addColorStop(1, 'rgba(7,12,24,' + near + ')');
      cx.fillStyle = g; cx.beginPath(); cx.arc(CX, CY, R, 0, 6.2832); cx.fill();
      cx.strokeStyle = 'rgba(103,232,249,' + .35 * near + ')'; cx.lineWidth = 1; cx.stroke();
      /* anéis em órbita */
      cx.save(); cx.translate(CX, CY); cx.rotate(-.38);
      cx.strokeStyle = 'rgba(139,92,246,' + .32 * near + ')'; cx.setLineDash([2, 9]); cx.lineDashOffset = -t * .012;
      cx.beginPath(); cx.ellipse(0, 0, R * 1.3, R * .36, 0, -.32, Math.PI + .32); cx.stroke(); cx.setLineDash([]);
      a = (t * .00035) % (Math.PI + .64) - .32; cx.fillStyle = 'rgba(196,181,253,' + near + ')'; cx.fillRect(Math.cos(a) * R * 1.3 - 2, Math.sin(a) * R * .36 - 2, 4, 4); cx.restore();
    }
    if (near > 0) {
      var B = [[], [], [], []], sz = Math.max(1.3, R / 150);
      for (i = 0; i < DOTS.length; i += 3) { p = proj(DOTS[i], DOTS[i + 1], DOTS[i + 2]); if (p[2] > .04 && p[0] > -5 && p[0] < W + 5) B[Math.min(3, (p[2] * 4) | 0)].push(p[0], p[1]); }
      for (b = 0; b < 4; b++) { cx.fillStyle = 'rgba(' + ['59,130,190', '56,160,215', '45,195,230', '94,225,245'][b] + ',' + (.3 + b * .2) * near + ')'; for (i = 0; i < B[b].length; i += 2) cx.fillRect(B[b][i] - sz / 2, B[b][i + 1] - sz / 2, sz, sz); }
    }
    if (near > .02) drawTrip(t, near);
  }
  /* a viagem de verdade: São Miguel → São Paulo → São Miguel */
  function drawTrip(t, al) {
    var a = vec(SM[0], SM[1]), b = vec(SP[0], SP[1]), i, k, p, h, v, pts = [];
    for (i = 0; i <= 30; i++) { k = i / 30; v = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; h = (1 + .1 * Math.sin(k * Math.PI)) / Math.hypot(v[0], v[1], v[2]); p = proj(v[0] * h, v[1] * h, v[2] * h); if (p[2] < .02) return; pts.push([p[0], p[1]]); }
    cx.strokeStyle = 'rgba(167,139,250,' + .75 * al + ')'; cx.lineWidth = 1.6; cx.beginPath(); pts.forEach(function (q, j) { if (j) cx.lineTo(q[0], q[1]); else cx.moveTo(q[0], q[1]); }); cx.stroke();
    k = (t / 2600) % 2; if (k > 1) k = 2 - k; p = pts[Math.round(ease(k) * 30)]; cx.fillStyle = 'rgba(255,255,255,' + al + ')'; cx.beginPath(); cx.arc(p[0], p[1], 2.6, 0, 6.2832); cx.fill();
    p = pts[30]; cx.fillStyle = 'rgba(196,181,253,' + al + ')'; cx.beginPath(); cx.arc(p[0], p[1], 3, 0, 6.2832); cx.fill(); label('São Paulo', p[0] - 10, p[1] + 16, 'rgba(196,181,253,' + al + ')', 'right', 11);
    beacon(pts[0][0], pts[0][1], t, al, 'São Miguel/RN');
  }
  function label(s, x, y, c, al, n) { if (window.T) s = window.T(s); cx.font = '600 ' + (n || 12) + 'px "JetBrains Mono",monospace'; cx.textAlign = al || 'left'; cx.lineWidth = 4; cx.strokeStyle = 'rgba(7,11,20,.8)'; cx.strokeText(s, x, y); cx.fillStyle = c; cx.fillText(s, x, y); }
  function beacon(x, y, t, al, s) {
    for (var i = 0; i < 2; i++) { var k = ((t / 1900) + i * .5) % 1; cx.strokeStyle = 'rgba(52,211,153,' + (1 - k) * al + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, 4 + k * 24, 0, 6.2832); cx.stroke(); }
    cx.fillStyle = 'rgba(52,211,153,' + al + ')'; cx.beginPath(); cx.arc(x, y, 4.5, 0, 6.2832); cx.fill();
    label(s, x + 12, y - 10, 'rgba(232,238,245,' + al + ')', 'left', 13);
  }

  /* ---------- parada 2: as torres ---------- */
  var MSG = ['1. Dados soltos: ninguém sabe o que está bom', '2. O script em Python lê todas as torres', '3. Tudo num mapa só', '4. Torre ruim? O e-mail sai sozinho'];
  function drawRN(t) {
    var al = clamp((cam.z - 3) / 8) * (1 - clamp((cam.z - 45) / 50)), i, p, q, s = Math.max(1.4, R * .00055), T, hub, k, x, y;
    if (al <= 0) return;
    for (i = 0; i < FINE.length; i++) { q = FINE[i]; p = proj(q[0][0], q[0][1], q[0][2]); if (p[0] < -4 || p[0] > W + 4 || p[1] < -4 || p[1] > H + 4) continue; cx.fillStyle = q[1] ? 'rgba(45,195,230,' + .5 * al + ')' : 'rgba(90,120,160,' + .24 * al + ')'; cx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s); }
    cx.beginPath(); for (i = 0; i < RN.length; i += 2) { q = vec(RN[i], RN[i + 1]); p = proj(q[0], q[1], q[2]); if (i) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); } cx.closePath();
    cx.fillStyle = 'rgba(34,211,238,' + .06 * al + ')'; cx.fill(); cx.strokeStyle = 'rgba(103,232,249,' + .85 * al + ')'; cx.lineWidth = 1.6; cx.shadowColor = '#22D3EE'; cx.shadowBlur = 12; cx.stroke(); cx.shadowBlur = 0;
    if (stage !== 1 || tw < .8) { q = vec(SM[0], SM[1]); p = proj(q[0], q[1], q[2]); beacon(p[0], p[1], t, al, 'São Miguel'); return; }
    T = reduce ? 13000 : (t - stageT) % 15000; var ph = T < 3200 ? 0 : T < 7000 ? 1 : T < 10000 ? 2 : 3;
    hub = [CX, W > 1000 ? 44 : W > 760 ? 92 : 34];
    var scan = clamp((T - 3200) / 3400);
    for (i = 0; i < TOW.length; i++) {
      q = TOW[i]; p = proj(q.v[0], q.v[1], q.v[2]); x = p[0]; y = p[1];
      var done = ph > 1 || (ph === 1 && q.r < scan), c = !done ? '148,163,184' : q.bad ? '248,113,113' : '52,211,153';
      if (ph === 1 && Math.abs(q.r - scan) < .16) { cx.strokeStyle = 'rgba(34,211,238,.55)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y - 9); cx.quadraticCurveTo((x + hub[0]) / 2, Math.min(y, hub[1] + 40) - 20, hub[0], hub[1] + 14); cx.stroke(); }
      tower(x, y, c, al, done && !q.bad ? 0 : (t / 900 + q.r) % 1);
      if (!done && Math.sin(t / 260 + q.r * 40) > .1) label('?', x + 7, y - 9, 'rgba(203,213,225,.75)', 'left', 11);
      if (ph === 3 && q.bad) { k = clamp((T - 10000 - q.r * 900) / 1700); if (k > 0) mail(x + (hub[0] - x) * ease(k), y - 14 + (hub[1] - y + 14) * ease(k) - Math.sin(k * Math.PI) * 26, k < 1 ? 1 : 0); }
    }
    var txt = ph < 2 ? 'script.py → banco de dados' : ph === 2 ? 'mapa ao vivo da rede' : 'e-mail enviado pro time'; if (window.T) txt = window.T(txt);
    if (ph) { cx.font = '600 12px "JetBrains Mono",monospace'; var w = cx.measureText(txt).width + 30; cx.fillStyle = 'rgba(11,17,32,.94)'; cx.strokeStyle = ph === 3 ? 'rgba(248,113,113,.8)' : 'rgba(34,211,238,.7)'; cx.lineWidth = 1.2; cx.beginPath(); cx.rect(hub[0] - w / 2, hub[1] - 15, w, 30); cx.fill(); cx.stroke(); cx.fillStyle = '#E8EEF5'; cx.textAlign = 'center'; cx.fillText(txt, hub[0], hub[1] + 4); }
    setNote(MSG[ph]);
    q = vec(SM[0], SM[1]); p = proj(q[0], q[1], q[2]); beacon(p[0], p[1], t, al, 'São Miguel');
  }
  function tower(x, y, c, al, k) {
    cx.strokeStyle = 'rgba(' + c + ',' + al + ')'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x - 4, y + 5); cx.lineTo(x, y - 8); cx.lineTo(x + 4, y + 5); cx.moveTo(x - 2.4, y); cx.lineTo(x + 2.4, y); cx.stroke();
    cx.fillStyle = 'rgba(' + c + ',' + al + ')'; cx.fillRect(x - 1.5, y - 10, 3, 3);
    if (k) { cx.strokeStyle = 'rgba(' + c + ',' + (1 - k) * .7 * al + ')'; cx.beginPath(); cx.arc(x, y - 8, 2 + k * 9, 0, 6.2832); cx.stroke(); }
  }
  function mail(x, y, a) { if (!a) return; cx.fillStyle = '#F8FAFC'; cx.fillRect(x - 9, y - 6, 18, 12); cx.strokeStyle = '#F87171'; cx.lineWidth = 1.6; cx.strokeRect(x - 9, y - 6, 18, 12); cx.beginPath(); cx.moveTo(x - 9, y - 6); cx.lineTo(x, y + 1); cx.lineTo(x + 9, y - 6); cx.stroke(); }

  /* ---------- paradas 3 e 4: pixel art ---------- */
  var px = document.createElement('canvas'), g = px.getContext('2d'), pw = 0, ph = 0, S = 4;
  function r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  var hv = 0, ht = -1e9;
  function hora() { var n = performance.now(); if (n - ht > 5000) { ht = n; hv = horaJa(); } return hv; }
  function horaJa() { try { return +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'America/Fortaleza' }).format(new Date()) % 24; } catch (e) { return new Date().getHours(); } }
  function sky() { var h = hora(); return h >= 6 && h < 16 ? { n: 0, c: ['#2F7FC4', '#4F9BD6', '#7DB9E4', '#B4D8EC', '#E2ECE2'], m: ['#7FA3B8', '#5F8A86', '#4B7560'], gr: ['#B98550', '#A3713F', '#8C5D33'] } : h >= 16 && h < 18 || h === 5 ? { n: 0, d: 1, c: ['#2B2A5E', '#6B3A78', '#B84F6E', '#EC7B52', '#FDBA5C'], m: ['#8A4A68', '#5E3558', '#3E2645'], gr: ['#7A4632', '#63372B', '#4C2A25'] } : { n: 1, c: ['#070B1E', '#0C1430', '#141F45', '#1F2D5C', '#2E3E70'], m: ['#1C2950', '#141E3D', '#0E162E'], gr: ['#2A2733', '#211F2B', '#191823'] }; }
  function ridge(y, a, f, o, c) { g.fillStyle = c; for (var x = 0; x < pw; x++) { var u = x - pw / 2, h = Math.round(y - a * (Math.sin(u * f + o) + .5 * Math.sin(u * f * 2.3 + o * 2) + .25 * Math.sin(u * f * 5.1))); g.fillRect(x, h, 1, ph - h); } }
  function mandacaru(x, y, h, n) { var a = n ? '#1F5B45' : '#2F8F5B', b = n ? '#2C7A5B' : '#49B173'; r(x, y - h, 5, h, a); r(x + 1, y - h, 1, h, b); r(x + 3, y - h + 1, 1, h - 1, b); var k = Math.round(h * .45); r(x - 6, y - k, 6, 4, a); r(x - 6, y - k - 9, 4, 10, a); r(x - 5, y - k - 9, 1, 11, b); r(x + 5, y - k - 5, 6, 4, a); r(x + 8, y - k - 16, 4, 12, a); r(x + 9, y - k - 16, 1, 13, b); r(x + 1, y - h - 2, 3, 2, '#F472B6'); r(x + 9, y - k - 17, 2, 1, '#F472B6'); }
  function sceneOut(t) {
    var s = sky(), i, m = Math.round(pw * (W > 900 ? .6 : .5)), y0 = ph - (W > 760 ? 46 : 26), x, w;
    for (i = 0; i < 5; i++) r(0, i * (y0 - 14) / 5, pw, Math.ceil((y0 - 14) / 5) + (i === 4 ? 18 : 1), s.c[i]);
    if (s.n) { for (i = 0; i < 60; i++) { x = (i * 97 + 31) % pw; if (Math.sin(t / 700 + i * 2) > -.6) r(x, (i * 41) % Math.max(20, y0 - 60), 1, 1, i % 5 ? '#C7D2FE' : '#FFFFFF'); } r(m + 34, 14, 11, 11, '#F1F5F9'); r(m + 33, 16, 13, 7, '#F1F5F9'); r(m + 38, 17, 2, 2, '#CBD5E1'); r(m + 41, 21, 2, 1, '#CBD5E1'); }
    else { x = s.d ? y0 - 46 : 14; r(m + 32, x, 15, 15, '#FDE68A'); r(m + 30, x + 2, 19, 11, '#FDE68A'); r(m + 34, x + 2, 11, 11, '#FEF3C7'); for (i = 0; i < 3; i++) { x = (t / 260 + i * 83) % (pw + 50) - 40; r(x, 16 + i * 11, 24, 4, 'rgba(255,255,255,.65)'); r(x + 5, 13 + i * 11, 12, 3, 'rgba(255,255,255,.65)'); } }
    ridge(y0 - 22, 11, .021, 1.2, s.m[0]); ridge(y0 - 11, 8, .033, 3.1, s.m[1]); ridge(y0 - 2, 4, .06, .4, s.m[2]);
    r(0, y0 + 3, pw, ph, s.gr[0]); r(0, y0 + 12, pw, ph, s.gr[1]); r(0, y0 + 24, pw, ph, s.gr[2]);
    for (i = 0; i < 40; i++) r((i * 53) % pw, y0 + 6 + (i * 17) % 38, 2 + i % 3, 1, s.gr[(i + 1) % 3]);
    /* casa de alpendre genérica: é uma ilustração, não a casa de ninguém */
    x = m - 42; w = 84; var y = y0 + 7, wall = s.n ? '#B9A48A' : '#F3E3C5', lit = s.n || s.d;
    r(x + 4, y - 27, w - 8, 27, wall); r(x + 4, y - 4, w - 8, 4, s.n ? '#2C5C78' : '#3E8FB8');
    r(x + 14, y - 20, 11, 11, '#5B3A29'); r(x + 15, y - 19, 9, 9, lit ? '#FDE68A' : '#8EC5DE'); r(x + 19, y - 19, 1, 9, '#5B3A29'); r(x + 15, y - 15, 9, 1, '#5B3A29');
    r(x + 37, y - 21, 11, 21, '#5B3A29'); r(x + 38, y - 20, 9, 20, s.n ? '#1F6F5B' : '#2FA27F'); r(x + 45, y - 10, 1, 2, '#FDE68A');
    for (i = 0; i < 9; i++) r(x - 4 + i * 3, y - 34 - i * 2 + 7, w + 8 - i * 6, 2, i % 2 ? '#B4532F' : '#CB6540'); r(x - 6, y - 26, w + 12, 3, '#9A4325');
    for (i = 0; i < 5; i++) r(x - 3 + i * 21.5, y - 24, 3, 24, '#7A4B2C'); r(x - 4, y, w + 8, 2, '#8B8178');
    /* rede balançando */
    var sw = reduce ? 0 : Math.round(Math.sin(t / 900) * 2); for (i = 0; i <= 18; i++) { var d = Math.round(Math.sin(i / 18 * Math.PI) * 8); r(x + 61 + i + (i > 4 && i < 14 ? sw : 0), y - 17 + d, 1, 3, i % 4 < 2 ? '#F472B6' : '#FBBF24'); }
    /* poste com fibra até a casa */
    var pxl = m - 66; r(pxl, y - 50, 3, 52, '#6B4A32'); r(pxl - 5, y - 47, 13, 2, '#6B4A32'); for (i = 0; i <= 26; i++) r(pxl + 3 + i, y - 46 + i * .55 + Math.sin(i / 26 * Math.PI) * 5, 1, 1, '#0F172A'); i = (t / 40) % 27; r(pxl + 3 + i, y - 46 + i * .55 + Math.sin(i / 26 * Math.PI) * 5, 2, 1, '#22D3EE');
    mandacaru(m + 92, y0 + 14, 38, s.n); mandacaru(m - 104, y0 + 16, 46, s.n); mandacaru(m + 132, y0 + 8, 28, s.n); mandacaru(m - 160, y0 + 8, 26, s.n); mandacaru(m + 176, y0 + 18, 48, s.n);
    if (W <= 760) mandacaru(m - 40, y0 + 20, 30, s.n);
    if (window.Boneco) { x = Math.min(m + (W > 760 ? 46 : 16), pw - 44); r(x + 6, ph - 5, 28, 2, 'rgba(0,0,0,.28)'); var ola = (t / 1000) % 6 < 2.4; window.Boneco.draw(g, x, ph - 66, { arms: ola ? (Math.sin(t / 130) > 0 ? 'wave1' : 'wave2') : 'down', eyes: ola ? 'happy' : (t % 3800) < 130 ? 'closed' : 'open', mouth: ola ? 'open' : 'smile', bob: reduce ? 0 : -(Math.floor(t / 700) % 2) }); }
    if (s.n) for (i = 0; i < 7; i++) if (Math.sin(t / 400 + i * 1.9) > .2) r(m - 70 + i * 24 + Math.sin(t / 900 + i) * 5, y0 - 4 + Math.cos(t / 700 + i) * 6 + i % 3 * 5, 1, 1, '#D9F99D');
  }
  function screen(x, y, w, h, kind, t) {
    var i, u, n; r(x - 2, y - 2, w + 4, h + 4, '#0B0F1C'); r(x, y, w, h, '#0E1830'); r(x + w / 2 - 3, y + h + 2, 6, 5, '#1E293B'); r(x + w / 2 - 9, y + h + 6, 18, 2, '#334155');
    if (kind === 'code') { n = Math.floor(t / 420); for (i = 0; i < (h - 4) / 3; i++) { u = (n + i) * 7 % 11; r(x + 3 + (u % 3) * 3, y + 3 + i * 3, 5 + u, 1, ['#22D3EE', '#A78BFA', '#34D399', '#64748B'][(n + i) % 4]); r(x + 10 + (u % 3) * 3 + u, y + 3 + i * 3, 4 + (u * 3) % 9, 1, '#94A3B8'); } r(x + 3, y + h - 3, 3, 1, Math.sin(t / 250) > 0 ? '#F8FAFC' : '#0E1830'); }
    else { r(x, y, w, 4, '#17223F'); r(x + 2, y + 1, 8, 2, '#22D3EE'); for (i = 0; i < 4; i++) { u = (t / 1300 + i * 1.7) % 4; r(x + 3, y + 7 + i * 5, w - 20, 3, '#1B2A4A'); r(x + 3, y + 7 + i * 5, 2, 3, u < 1.4 ? '#F87171' : u < 2.2 ? '#FACC15' : '#34D399'); r(x + 7, y + 8 + i * 5, 6 + i * 3 % 9, 1, '#94A3B8'); } for (i = 0; i < 10; i++) { u = 4 + Math.round(Math.abs(Math.sin(i * .9 + Math.floor(t / 500) * .3)) * 13); r(x + w - 14 + i * 1.2, y + h - 3 - u, 1, u, '#8B5CF6'); } }
  }
  function sceneIn(t) {
    var s = sky(), m = Math.round(pw * (W > 900 ? .6 : .5)), y0 = ph - (W > 760 ? 40 : 35), i, x;
    r(0, 0, pw, ph, '#1B1F38'); for (i = 0; i < pw; i += 14) r(i, 0, 1, y0, '#1F2442'); r(0, y0 + 13, pw, ph, '#2A1D24'); for (i = 0; i < pw; i += 22) r(i, y0 + 13, 1, ph, '#21161C'); r(0, y0 + 11, pw, 2, '#33385C');
    /* fita de LED */
    for (i = 0; i < pw; i += 3) r(i, 3, 2, 1, ['#22D3EE', '#60A5FA', '#8B5CF6'][Math.floor(i / 9 + t / 300) % 3]);
    /* janela com a serra lá fora */
    var wx = m - 98; r(wx - 3, 17, 50, 46, '#6B4A32'); for (i = 0; i < 5; i++) r(wx, 20 + i * 6, 44, 6, s.c[i]); r(wx, 47, 44, 13, s.m[1]); for (i = 0; i < 44; i++) { x = 47 - Math.round(5 + 4 * Math.sin(i * .15) + 2 * Math.sin(i * .4)); r(wx + i, x, 1, 48 - x, s.m[0]); } r(wx + 32, 40, 3, 18, s.n ? '#1F5B45' : '#2F8F5B'); r(wx + 28, 47, 4, 2, '#2F8F5B'); r(wx + 28, 43, 2, 5, '#2F8F5B'); if (s.n) for (i = 0; i < 8; i++) r(wx + 3 + i * 5, 21 + i * 7 % 17, 1, 1, '#FFFFFF'); r(wx + 21, 20, 2, 40, '#6B4A32'); r(wx - 5, 62, 54, 3, '#7E5A3D');
    /* prateleira com mandacaru */
    r(m + 56, 44, 46, 3, '#6B4A32'); r(m + 62, 37, 9, 7, '#B4532F'); r(m + 65, 25, 4, 12, '#2F8F5B'); r(m + 62, 30, 3, 2, '#2F8F5B'); r(m + 62, 27, 2, 4, '#2F8F5B'); r(m + 66, 24, 2, 1, '#F472B6'); [['#22D3EE', 13], ['#8B5CF6', 11], ['#FACC15', 14], ['#F87171', 12]].forEach(function (b, j) { r(m + 78 + j * 5, 44 - b[1], 4, b[1], b[0]); });
    /* mesa e telas */
    screen(m - 57, y0 - 40, 44, 27, 'code', t); screen(m + 13, y0 - 40, 44, 27, 'atlas', t);
    r(m - 72, y0 - 4, 146, 5, '#8A5A38'); r(m - 72, y0 + 1, 146, 2, '#6B4429'); r(m - 68, y0 + 3, 4, 26, '#6B4429'); r(m + 66, y0 + 3, 4, 26, '#6B4429'); r(m - 12, y0 - 6, 24, 2, '#334155');
    r(m + 61, y0 - 10, 6, 6, '#F1F5F9'); r(m + 67, y0 - 9, 2, 3, '#F1F5F9'); for (i = 0; i < 3; i++) r(m + 63 + Math.sin(t / 300 + i) * 1.5, y0 - 13 - i * 3 - (t / 200) % 3, 1, 2, 'rgba(255,255,255,.4)');
    /* eu programando de costas; de vez em quando giro a cadeira e dou um oi */
    var bn = window.Boneco, k = (t / 1000) % 10, by = y0 - 31; x = m - 20;
    if (!bn) return;
    if (reduce || k < 5.6) bn.back(g, x, by, { key: !reduce && Math.sin(t / 90) > 0 });
    else if (k < 5.85 || k > 9.75) bn.side(g, x, by);
    else bn.front(g, x, by, { arms: k > 6.2 && k < 8.2 ? (Math.sin(t / 130) > 0 ? 'wave1' : 'wave2') : '', eyes: k > 6.2 && k < 8.2 ? 'happy' : (t % 2900) < 130 ? 'closed' : 'open', mouth: k > 6.2 && k < 8.2 ? 'open' : 'smile' });
  }
  function drawPixel(t, al, fn) { g.clearRect(0, 0, pw, ph); fn(t); cx.save(); cx.globalAlpha = al; cx.imageSmoothingEnabled = false; cx.drawImage(px, 0, 0, pw * S, ph * S); cx.restore(); }

  /* ---------- quadro ---------- */
  var lastNote = '', note = $('glnote');
  function setNote(s) { if (s !== lastNote) { lastNote = s; note.textContent = s; note.hidden = !s; } }
  function frame(t) {
    if (tw < 1) { tw = clamp((t - twT) / twD); var k = ease(tw); cam.lon = from.lon + (to.lon - from.lon) * k; cam.lat = from.lat + (to.lat - from.lat) * k; cam.z = Math.exp(Math.log(from.z) + (Math.log(to.z) - Math.log(from.z)) * k); if (tw === 1) stageT = t; }
    else if (stage === 0 && !drag && !reduce && t - freeT > 2500) { /* balanço suave: São Miguel fica sempre à vista */
      var alvo = -44 + Math.sin(t / 6000) * 28; while (alvo - cam.lon > 180) alvo += -360; while (alvo - cam.lon < -180) alvo += 360;
      cam.lon += (alvo - cam.lon) * .025; cam.lat += (view(0).lat - cam.lat) * .025;
    }
    setCam(); cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
    var pix = clamp((cam.z - 60) / 70);
    if (pix < 1) { drawGlobe(t); drawRN(t); }
    if (pix > 0) { var goal = stage === 3 ? 1 : 0; mix = reduce ? goal : mix + (goal - mix) * .14; if (mix < .99) drawPixel(t, pix, sceneOut); if (mix > .01) drawPixel(t, pix * mix, sceneIn); }
    if (stage !== 1) setNote(stage === 0 ? (tw === 1 ? 'Arraste para girar' : '') : stage === 2 ? 'Agora em São Miguel: ' + horaTxt() : 'Home office em São Miguel/RN');
    else if (tw < .8) setNote('');
  }
  function horaTxt() { try { return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' }).format(new Date()); } catch (e) { return ''; } }
  function loop(n) { if (!on || document.hidden) { looping = false; return; } requestAnimationFrame(loop); if (n - clock < 24) return; clock = n; frame(n); }
  function wake() { if (!ready || !on) return; if (reduce) { frame(performance.now()); return; } if (!looping) { looping = true; requestAnimationFrame(loop); } }
  function size() {
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = w; H = h; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D;
    base = Math.min(W * (W > 900 ? .3 : .4), H * .39); S = Math.max(2, Math.round(H / (W > 760 ? 140 : 125))); pw = Math.ceil(W / S); ph = Math.ceil(H / S); px.width = pw; px.height = ph;
    if (tw === 1 && stage) { var v = view(stage); cam = { lon: v.lon, lat: v.lat, z: v.z }; }
    if (ready) frame(performance.now());
  }

  /* ---------- controles ---------- */
  var INFO = [
    ['O mundo é grande', 'Mas a minha história começa num pontinho verde do interior do Rio Grande do Norte. Fui tentar a vida em São Paulo e voltei. Bora ver de perto?', 'Viajar até lá'],
    ['Torres que avisam sozinhas', 'Na Brisanet, os dados de mais de 4 mil sites 4G/5G ficavam espalhados. Juntei tudo num banco de dados com um script em Python: a rede inteira virou um mapa, e torre com problema passou a avisar o time por e-mail.', 'Chegar em São Miguel'],
    ['São Miguel, minha terra', 'Serra, mandacaru e rede no alpendre. Foi aqui que comecei, no suporte de redes, e foi pra cá que voltei. O céu da cena acompanha o horário daqui.', 'Entrar no escritório'],
    ['É daqui que eu trabalho', 'Remoto, do interior, cuidando de ambientes com 5 a 7 mil alertas por dia. Nas telas, código em Python e automação separando o que é problema do que é barulho.', 'Voltar pro mundo']
  ];
  var tabs = box.querySelectorAll('[data-st]'), ttl = $('glt'), txt = $('glp'), nx = $('glnx');
  function goTo(i) {
    var now = performance.now(), v = view(i), l; from = { lon: cam.lon, lat: cam.lat, z: cam.z }; l = v.lon; while (l - from.lon > 180) l -= 360; while (l - from.lon < -180) l += 360;
    to = { lon: l, lat: v.lat, z: v.z }; var same = Math.abs(Math.log(to.z / from.z)) < .01; twD = same ? 400 : 1500 + 320 * Math.abs(Math.log(to.z / from.z)); stage = i; twT = now; tw = reduce ? 1 : 0; if (reduce) { cam = to; mix = i === 3 ? 1 : 0; }
    stageT = now; if (i < 2 && cam.z < 60) mix = 0;
    ttl.textContent = INFO[i][0]; txt.textContent = INFO[i][1]; nx.textContent = INFO[i][2] + (i === 3 ? ' ↺' : ' →');
    tabs.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); box.dataset.stage = i; wake();
  }
  tabs.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i); }); });
  nx.addEventListener('click', function () { goTo((stage + 1) % 4); });
  cv.addEventListener('pointerdown', function (e) { if (stage || tw < 1) return; drag = { x: e.clientX, y: e.clientY, lon: cam.lon, lat: cam.lat }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; cam.lon = drag.lon - (e.clientX - drag.x) * 57.3 / base; cam.lat = Math.max(-70, Math.min(70, drag.lat + (e.clientY - drag.y) * 57.3 / base)); if (reduce) wake(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function () { if (drag) freeT = performance.now(); drag = null; }); });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  document.addEventListener('visibilitychange', wake);
  (window.quandoOcioso || function (f) { setTimeout(f, 300); })(function () {
    build(); cam.lon = -44; size();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; wake(); }, { rootMargin: '80px' }).observe(box); else { on = true; wake(); }
  });
})();
