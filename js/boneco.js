/* Boneco do Erickson em pixel art, desenhado a partir das fotos dele (img/perfil.jpg e img/eu.jpg):
   cabelo preto cacheado, barba, alargador preto nas duas orelhas, alto (1,82 m) e forte, camiseta preta estampada e calça de moletom cinza.
   É um desenho só para o site todo: mascote do rodapé, frente da casa e escritório.
   window.Boneco = { W, H, draw(ctx, x, y, pose), back(ctx, x, y, pose), side(ctx, x, y), front(ctx, x, y, pose) } */
(function () {
  'use strict';
  var C = { k: '#050609', h: '#101218', H: '#39404F', s: '#F0C3A0', S: '#D9A07C', d: '#B97E5F', B: '#86695A', b: '#3B312E', w: '#FFFFFF', e: '#1D1310', m: '#4A2A27', r: '#07080B', R: '#5B6474', D: '#C98F6C', G: '#FBD7BA',
    t: '#171820', T: '#272935', u: '#3A3D4C', p: '#AEB5C1', P: '#8A92A1', q: '#6E7686', n: '#F4F6FA', N: '#94A3B8', V: '#A78BFA' };
  var HAIR = [
    '.......hhh..hhh.....',
    '....hhhHHhhhhHHhh...',
    '..hhHHhhhHhhHhhhHh..',
    '.hhHhhhkkhhhhhkkhhh.',
    '.hHhhkkhhhHHhhhhhHh.',
    'hhhhkhhhHHhhhkkhhhHh',
    'hkhhHHhHhhhhkhhhHhhh',
    '.kkHhhhhhkkhhhHHhhkh'];
  var FACE = [
    '.hhhkhhHhkhhhhhkhhh.',
    '..hhkhshhhsshhhkhh..',
    '..hhhsshhssshhsshh..',
    '..hhsssshssssssshh..',
    '..hsssssssssssssSh..',
    '..SssssssssssssssS..',
    '..SssssssssssssssS..',
    '..dsssssssSssssssd..',
    '..dBsssssSSsssssBd..',
    '...BBssbbbbbbssBB...',
    '...BBssssssssssBB...',
    '...BBBssssssssBBB...',
    '....BBBssbbssBBB....',
    '.....BBBbbbbBBB.....',
    '.......BBBBBB.......'];
  var NUCA = [
    '.hhhkhhHhkhhhhhkhhh.',
    '..hhHHhhhkkhhHHhhh..',
    '..hHhhkhhhhhHhhkhh..',
    '..hhhkkhhHHhhhkkhh..',
    '..hkhhhhHhhhkhhhhh..',
    '..SkhhhhkhhhhhhkhS..',
    '..ShkhhhhhhkhhhkhS..',
    '..dskhhkhhhhhkhksd..',
    '...SskhhhhkhhhksS...',
    '....SsskkhhkkssS....',
    '.....SssssssssS.....'];
  var PRINT = ['w......V', 'ww.ww.VV', '.wwwwVV.', '.wtwwtV.', '.wwwwVV.', '.twtwtV.', '..wwVV..'];
  function R(g, x, y, w, h, c) { g.fillStyle = C[c] || c; g.fillRect(x, y, w, h); }
  function grid(g, x, y, rows) { rows.forEach(function (l, j) { for (var i = 0; i < l.length; i++) { if (l[i] === '.') continue; var n = i; while (l[n + 1] === l[i]) n++; R(g, x + i, y + j, n - i + 1, 1, l[i]); i = n; } }); }

  function head(g, x, y, p) {
    p = p || {}; grid(g, x, y, HAIR); grid(g, x, y + 8, FACE);
    /* sobrancelhas grossas */
    var up = p.eyes === 'happy' ? -1 : 0; R(g, x + 4, y + 12 + up, 4, 1, 'k'); R(g, x + 12, y + 12 + up, 4, 1, 'k');
    if (p.eyes === 'closed') { R(g, x + 5, y + 15, 3, 1, 'e'); R(g, x + 12, y + 15, 3, 1, 'e'); }
    else if (p.eyes === 'happy') { R(g, x + 5, y + 14, 1, 1, 'e'); R(g, x + 6, y + 13, 1, 1, 'e'); R(g, x + 7, y + 14, 1, 1, 'e'); R(g, x + 12, y + 14, 1, 1, 'e'); R(g, x + 13, y + 13, 1, 1, 'e'); R(g, x + 14, y + 14, 1, 1, 'e'); }
    /* as duas pupilas andam juntas: 0 esquerda, 1 meio, 2 direita */
    else { var d = p.eyes === 'L' ? 0 : p.eyes === 'R' ? 2 : 1; [4, 12].forEach(function (o) { R(g, x + o, y + 13, 4, 2, 'w'); R(g, x + o + d, y + 13, 2, 2, 'e'); }); }
    if (p.mouth === 'open') { R(g, x + 7, y + 18, 6, 1, 'w'); R(g, x + 7, y + 19, 6, 1, 'm'); R(g, x + 8, y + 20, 4, 1, 'm'); }
    else if (p.mouth === 'flat') R(g, x + 8, y + 18, 4, 1, 'd');
    else { R(g, x + 7, y + 18, 6, 1, 'w'); R(g, x + 6, y + 17, 1, 1, 'd'); R(g, x + 13, y + 17, 1, 1, 'd'); R(g, x + 8, y + 19, 4, 1, 'd'); }
    /* luz no nariz e nas maçãs do rosto */
    R(g, x + 9, y + 14, 1, 2, 'G'); R(g, x + 4, y + 15, 1, 1, 'G'); R(g, x + 15, y + 15, 1, 1, 'G');
    /* alargador preto nas duas orelhas */
    [1, 17].forEach(function (o) { R(g, x + o, y + 16, 2, 3, 'r'); R(g, x + o, y + 16, 1, 1, 'R'); });
  }

  function leg(g, x, y, h) {
    R(g, x, y, 8, h, 'p'); R(g, x + 6, y, 2, h, 'P'); R(g, x + 1, y + 1, 1, Math.max(1, h - 4), '#C3C9D3'); if (h > 11) { R(g, x + 2, y + 8, 4, 1, 'P'); R(g, x + 3, y + 11, 3, 1, 'P'); }
    R(g, x + 1, y + h - 2, 6, 2, 'q'); R(g, x - 1, y + h, 9, 2, 'n'); R(g, x + 1, y + h, 3, 1, 'N'); R(g, x - 1, y + h + 2, 9, 1, 'N');
  }
  /* braços fortes: s = lado (-1 esquerda da tela, 1 direita) */
  function arm(g, x, y, s, a) {
    var X = s < 0 ? x + 2 : x + 31, inn = s < 0 ? 5 : 0, k;
    if (a === 'up' || a === 'wave1' || a === 'wave2') {
      R(g, X, y + 23, 7, 6, 't'); R(g, X + (s < 0 ? 0 : 6), y + 24, 1, 4, 'T'); k = a === 'wave1' ? s * 2 : 0;
      R(g, X + (s < 0 ? 0 : 1), y + 21, 6, 2, 'u'); R(g, X + (s < 0 ? 0 : 1), y + 15, 6, 6, 's'); R(g, X + (s < 0 ? 5 : 1), y + 15, 1, 6, 'S'); R(g, X + (s < 0 ? 0 : 6), y + 16, 1, 4, 'G');
      R(g, X + 1 + k / 2, y + 9, 5, 6, 's'); R(g, X + 1 + k / 2 + (s < 0 ? 4 : 0), y + 9, 1, 6, 'S'); R(g, X + 1 + k, y + 4, 5, 5, 's'); R(g, X + 2 + k, y + 3, 1, 1, 's'); R(g, X + 4 + k, y + 3, 1, 1, 's'); R(g, X + 1 + k + (s < 0 ? 5 : -1), y + 6, 1, 2, 'S'); return;
    }
    var f = a === 'fwd', l = f ? -2 : 0, q = f ? -s : 0;
    R(g, X + 1, y + 23, 6, 1, 't'); R(g, X, y + 24, 7, 8, 't'); R(g, X + (s < 0 ? 1 : 5), y + 25, 1, 5, 'T'); R(g, X, y + 32, 7, 1, 'u');
    R(g, X, y + 33, 7, 3, 's'); R(g, X + (s < 0 ? 5 : 0), y + 33, 2, 3, 'S'); R(g, X + (s < 0 ? 1 : 5), y + 33, 1, 3, 'G');
    R(g, X + 1 + q, y + 36, 5, 6 + l, 's'); R(g, X + 1 + q + (s < 0 ? 4 : 0), y + 36, 1, 6 + l, 'S'); R(g, X + 1 + q, y + 41 + l, 5, 4, 's'); R(g, X + 1 + q, y + 44 + l, 4, 1, 'S'); R(g, X + 1 + q + inn - (s < 0 ? 0 : 1), y + 42 + l, 1, 2, 'D');
  }
  function torso(g, x, y, print) {
    /* pescoço e trapézio */
    R(g, x + 15, y + 20, 10, 4, 'S'); R(g, x + 16, y + 22, 8, 2, 's'); R(g, x + 11, y + 22, 5, 2, 't'); R(g, x + 24, y + 22, 5, 2, 't');
    R(g, x + 8, y + 23, 24, 10, 't'); R(g, x + 9, y + 33, 22, 4, 't'); R(g, x + 10, y + 37, 20, 6, 't'); R(g, x + 11, y + 43, 18, 1, 'T');
    R(g, x + 16, y + 23, 8, 2, 's'); R(g, x + 15, y + 23, 1, 2, 'u'); R(g, x + 24, y + 23, 1, 2, 'u'); R(g, x + 16, y + 25, 8, 1, 'u');
    /* costura raglan, peitoral e dobras */
    [[14, 25], [13, 26], [12, 27], [11, 28], [10, 30]].forEach(function (c) { R(g, x + c[0], y + c[1], 1, 1, 'u'); R(g, x + 39 - c[0], y + c[1], 1, 1, 'u'); });
    R(g, x + 9, y + 32, 5, 1, 'T'); R(g, x + 26, y + 32, 5, 1, 'T'); R(g, x + 9, y + 34, 1, 3, 'T'); R(g, x + 30, y + 34, 1, 3, 'T'); R(g, x + 12, y + 40, 6, 1, 'T'); R(g, x + 23, y + 38, 5, 1, 'T');
    if (print) { grid(g, x + 15, y + 28, PRINT); R(g, x + 12, y + 37, 2, 2, 'V'); }
  }
  function draw(g, x, y, p) {
    p = p || {}; var b = p.bob || 0, L = p.legs || 'stand', a = p.arms || 'down', Y = y + 43;
    if (L === 'walkA') { leg(g, x + 11, Y, 12); leg(g, x + 21, Y, 16); }
    else if (L === 'walkB') { leg(g, x + 11, Y, 16); leg(g, x + 21, Y, 12); }
    else if (L === 'jump') { leg(g, x + 10, Y, 11); leg(g, x + 22, Y, 11); }
    else { leg(g, x + 11, Y, 16); leg(g, x + 21, Y, 16); }
    R(g, x + 11, Y, 18, 3, 'p'); R(g, x + 19, Y + 1, 2, 5, 'P'); R(g, x + 18, Y + 1, 1, 3, 'n'); R(g, x + 21, Y + 1, 1, 2, 'n');
    y += b; torso(g, x, y, true);
    arm(g, x, y, -1, a === 'up' ? 'up' : a === 'swingA' ? 'fwd' : 'down'); arm(g, x, y, 1, a === 'up' || a === 'wave1' || a === 'wave2' ? a : a === 'swingB' ? 'fwd' : 'down');
    head(g, x + 10, y, p);
  }
  /* sentado: a cadeira e o corpo giram juntos (costas → perfil → frente) */
  var PERFIL = [
    '......hhhhhhhh......', '....hhHHhhhHHhhh....', '...hHhhkhhHhhkhhh...', '..hhhkhhHhhkhhHhhh..', '..hHhhhkhhhhkhhhHh..', '..hhkhhhHHhhhkhhhh..', '..hhhHhhhkhhHhhkhh..', '..hkhhhkhhhhkhhhs...',
    '..hhhkhhhhkhhssss...', '..hhhhhkhhhsssss....', '...hhkhhhhsssssss...', '...hhhhhhsssskkks...', '...hhhhShssssssss...', '...hhhsSSsssswess...', '...hhhssSssssweess..', '....hhsrrsssssssss..',
    '....hhsrrBsssssssS..', '.....hsrrBBssssbbs..', '.....sssBBBssswww...', '.....sssBBBBsssss...', '.....SssBBBBBbbb....', '.....SSss.BBBBB.....', '.....SSsss..........'];
  function base(g, x, y) { R(g, x + 18, y + 51, 4, 8, '#1E293B'); R(g, x + 9, y + 59, 22, 2, '#1E293B'); R(g, x + 8, y + 61, 3, 2, '#334155'); R(g, x + 29, y + 61, 3, 2, '#334155'); }
  function back(g, x, y, p) {
    p = p || {}; base(g, x, y); torso(g, x, y, false); R(g, x + 15, y + 23, 10, 3, 't'); R(g, x + 15, y + 22, 10, 1, 'u');
    var k = p.key ? 1 : 0; R(g, x + 2, y + 24, 7, 7, 't'); R(g, x + 31, y + 24, 7, 7, 't'); R(g, x + 3, y + 23, 6, 1, 't'); R(g, x + 31, y + 23, 6, 1, 't');
    R(g, x, y + 28 + k, 5, 6, 's'); R(g, x + 35, y + 29 - k, 5, 6, 's'); R(g, x + 4, y + 28 + k, 1, 6, 'S'); R(g, x + 35, y + 29 - k, 1, 6, 'S');
    grid(g, x + 10, y, HAIR); grid(g, x + 10, y + 8, NUCA); [1, 17].forEach(function (o) { R(g, x + 10 + o, y + 15, 2, 3, 'r'); R(g, x + 10 + o, y + 15, 1, 1, 'R'); });
    R(g, x + 8, y + 30, 24, 20, '#2B3252'); R(g, x + 10, y + 32, 20, 15, '#3A4370');
  }
  function side(g, x, y) {
    base(g, x, y); R(g, x + 8, y + 27, 4, 21, '#2B3252'); R(g, x + 9, y + 29, 1, 17, '#3A4370'); R(g, x + 9, y + 47, 24, 4, '#2B3252');
    R(g, x + 16, y + 21, 7, 4, 'S'); R(g, x + 12, y + 24, 16, 19, 't'); R(g, x + 13, y + 23, 12, 1, 't'); R(g, x + 27, y + 27, 2, 9, 't'); R(g, x + 13, y + 41, 14, 1, 'T');
    R(g, x + 13, y + 41, 22, 7, 'p'); R(g, x + 13, y + 46, 22, 2, 'P'); R(g, x + 29, y + 46, 7, 11, 'p'); R(g, x + 29, y + 48, 2, 9, 'P'); R(g, x + 29, y + 56, 7, 2, 'q'); R(g, x + 29, y + 58, 11, 2, 'n'); R(g, x + 29, y + 60, 11, 1, 'N');
    R(g, x + 16, y + 25, 8, 9, 't'); R(g, x + 16, y + 26, 1, 7, 'T'); R(g, x + 16, y + 33, 8, 1, 'u'); R(g, x + 17, y + 34, 6, 5, 's'); R(g, x + 17, y + 34, 1, 5, 'S'); R(g, x + 19, y + 37, 13, 4, 's'); R(g, x + 19, y + 40, 13, 1, 'S');
    grid(g, x + 10, y, PERFIL); R(g, x + 17, y + 15, 1, 1, 'R');
  }
  function front(g, x, y, p) {
    p = p || {}; base(g, x, y); R(g, x + 6, y + 26, 28, 22, '#2B3252'); R(g, x + 6, y + 47, 28, 4, '#232946');
    torso(g, x, y, true); [0, 1].forEach(function (i) { var X = x + (i ? 21 : 10); R(g, X, y + 42, 9, 7, 'p'); R(g, X + 1, y + 42, 7, 1, '#C3C9D3'); R(g, X, y + 48, 9, 1, 'P'); R(g, X + 1, y + 49, 7, 9, 'P'); R(g, X + 1, y + 49, 3, 9, 'p'); R(g, X + 1, y + 57, 7, 1, 'q'); R(g, X, y + 58, 9, 3, 'n'); R(g, X, y + 61, 9, 1, 'N'); });
    if (p.arms) arm(g, x, y, 1, p.arms);
    [-1, 1].forEach(function (s) { if (s > 0 && p.arms) return; var X = s < 0 ? x + 3 : x + 31, H = s < 0 ? x + 8 : x + 26; R(g, X, y + 24, 6, 8, 't'); R(g, X, y + 32, 6, 1, 'u'); R(g, X, y + 33, 6, 5, 's'); R(g, s < 0 ? X : X + 5, y + 33, 1, 5, 'S'); R(g, s < 0 ? X + 1 : H, y + 38, 10, 4, 's'); R(g, s < 0 ? X + 1 : H, y + 41, 10, 1, 'S'); });
    head(g, x + 10, y, p);
  }
  window.Boneco = { W: 40, H: 62, draw: draw, back: back, side: side, front: front };
})();
