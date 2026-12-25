/* Karakter penonton: tampilan ditentukan username (selalu sama untuk orang yang sama) */
(function () {
  const DS = window.DS, U = DS.U, A = DS.art, sh = U.shade;
  const SKIN = ['#f6c9a0', '#e9b184', '#d3946a', '#b67650', '#925a3c'], HAIR = ['#2b1a24', '#3a2430', '#5a3426', '#1c1830', '#7a4a2a'];
  const CLOTH = ['#e5584f', '#2f9c95', '#ffb32e', '#4a6fc4', '#8a55b0', '#f07f9d', '#5fa653', '#e07b35', '#3aa7d0', '#f4e3c4', '#c0455f', '#51617f'];
  const FIT = ['belang', 'jashujan', 'batik', 'overall', 'rompi', 'hoodie', 'kemeja'], HAT = [null, null, 'caping', 'caping', 'ember', 'kupluk', 'topi', 'bandana'];

  const PUAN = /(^|[^a-z])(siti|nur|nurul|aisy?ah|fatimah|zahra|bu|ibu|teh|teteh|mbak|mba|umi|ummi|neng|khadijah|aminah|laila|salma|hani|nisa|annisa|hijab|ukhti|bunda|mama|emak)([^a-z]|$)/, PRIA = /(^|[^a-z])(pak|bapak|kang|mang|mas|bang|abang|om|akang|aa|gus|ustadz?|kyai|muhammad|mohamm?ad|ahmad|abdul|budi|agus|joko|dedi)([^a-z]|$)/;
  DS.lookFor = function (id, name) {
    const r = U.rng(DS.pipeline.hash('ds' + id)), p = a => a[Math.floor(r(a.length))]; r();
    const L = { skin: p(SKIN), hair: p(HAIR), top: p(CLOTH), top2: p(CLOTH), pants: p(['#3f4a78', '#5b3a55', '#2f5d6b', '#6b4a3a', '#7c7f9c', '#2d3352']), fit: p(FIT), hat: p(HAT), hatC: p(CLOTH), style: p(['pendek', 'jabrik', 'panjang', 'kuncir', 'pendek', 'ikal', 'jabrik', 'belah']), shorts: r() < .45, glasses: r() < .16, boots: p(['#ffb32e', '#2f7a72', '#8a4a3a', '#444a70', '#c8404f']), seed: r(1e6) };
    // hijab hanya bila namanya memberi petunjuk; nama lelaki selalu berambut pendek
    const nm = String(name || id).toLowerCase(); if (PRIA.test(nm)) { if (L.style === 'panjang' || L.style === 'kuncir') L.style = 'pendek'; } else if (PUAN.test(nm)) L.style = r() < .75 ? 'hijab' : 'panjang';
    if (L.top2 === L.top) L.top2 = '#fff0d2'; if (L.style === 'hijab') { L.shorts = false; if (L.hat && L.hat !== 'caping' && L.hat !== 'ember') L.hat = null; L.hijab = p(['#2f9c95', '#c0455f', '#8a55b0', '#e9b9a0', '#3e5f9c', '#d98f3c', '#6f8f5a', '#f0d8c0']); }
    return L;
  };

  /* semua bagian tubuh dalam satu kanvas 300 x 140 */
  const F = { head: [0, 0, 130, 140], torso: [130, 0, 74, 66], arm: [206, 0, 30, 54], leg: [240, 0, 30, 46], arm2: [206, 60, 30, 54] };
  function sheet(L) {
    const base = A.bake(300, 140, g => {
      const { el, rr, poly, line, lin } = A, rim = 'rgba(255,214,140,.6)', dim = 'rgba(70,20,90,.22)';
      const long = L.style === 'hijab' || L.fit === 'jashujan' || L.fit === 'hoodie';
      /* ---- kepala: pusat 65,92, leher 65,122 ---- */
      const cx = 65, cy = 90;
      if (L.style === 'panjang' && L.hat !== 'x') { g.fillStyle = sh(L.hair, -.1); rr(g, cx - 33, cy - 24, 66, 56, 22); g.fill(); }
      if (L.style === 'kuncir') { g.fillStyle = L.hair; el(g, cx - 38, cy - 2, 11, 18, .4); g.fill(); g.fillStyle = L.top2; el(g, cx - 31, cy - 12, 5); g.fill(); }
      if (L.style === 'hijab') { g.fillStyle = lin(g, cx - 34, 0, cx + 34, 0, sh(L.hijab, -.25), L.hijab, sh(L.hijab, .15)); g.beginPath(); g.moveTo(cx - 34, cy + 2); g.bezierCurveTo(cx - 38, cy - 46, cx + 38, cy - 46, cx + 34, cy + 2); g.quadraticCurveTo(cx + 40, cy + 34, cx + 25, cy + 42); g.quadraticCurveTo(cx, cy + 50, cx - 25, cy + 42); g.quadraticCurveTo(cx - 40, cy + 34, cx - 34, cy + 2); g.fill(); }
      else { g.fillStyle = sh(L.skin, -.16); el(g, cx - 28, cy + 4, 7, 8); g.fill(); g.fillStyle = L.skin; el(g, cx + 29, cy + 4, 6, 8); g.fill(); g.fillStyle = sh(L.skin, -.2); g.fillRect(cx - 7, cy + 20, 14, 14); }
      const face = () => { g.beginPath(); g.moveTo(cx - 28, cy - 4); g.bezierCurveTo(cx - 28, cy - 34, cx + 29, cy - 34, cx + 29, cy - 4); g.bezierCurveTo(cx + 30, cy + 18, cx + 16, cy + 27, cx + 2, cy + 27); g.bezierCurveTo(cx - 14, cy + 27, cx - 28, cy + 18, cx - 28, cy - 4); g.closePath(); };
      face(); g.fillStyle = lin(g, cx - 28, 0, cx + 30, 0, sh(L.skin, -.14), L.skin, sh(L.skin, .12)); g.fill();
      g.save(); face(); g.clip(); g.fillStyle = 'rgba(255,90,90,.3)'; el(g, cx - 13, cy + 12, 7, 4.5); g.fill(); el(g, cx + 22, cy + 12, 6, 4.5); g.fill(); g.restore();
      g.fillStyle = sh(L.skin, -.18); el(g, cx + 6, cy + 8, 3.4, 2.4); g.fill();
      /* rambut */
      const cap = (drop, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - 31, cy + drop); g.bezierCurveTo(cx - 36, cy - 44, cx + 36, cy - 44, cx + 32, cy + drop - 4); g.quadraticCurveTo(cx + 28, cy - 14, cx + 14, cy - 15); };
      if (L.style === 'hijab') { g.fillStyle = L.hijab; g.beginPath(); g.moveTo(cx - 33, cy + 4); g.bezierCurveTo(cx - 36, cy - 44, cx + 36, cy - 44, cx + 33, cy + 4); g.bezierCurveTo(cx + 30, cy + 26, cx + 18, cy + 33, cx + 2, cy + 33); g.bezierCurveTo(cx - 16, cy + 33, cx - 31, cy + 24, cx - 33, cy + 4); g.moveTo(cx - 25, cy); g.bezierCurveTo(cx - 23, cy + 18, cx - 12, cy + 25, cx + 2, cy + 25); g.bezierCurveTo(cx + 16, cy + 25, cx + 26, cy + 16, cx + 27, cy); g.bezierCurveTo(cx + 26, cy - 25, cx - 24, cy - 25, cx - 25, cy); g.fill('evenodd'); g.strokeStyle = 'rgba(60,20,80,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 24, cy + 34); g.quadraticCurveTo(cx, cy + 44, cx + 22, cy + 32); g.stroke(); }
      else if (L.style === 'pendek' || L.style === 'kuncir') { cap(2, L.hair); g.quadraticCurveTo(cx - 6, cy - 10, cx - 20, cy - 14); g.quadraticCurveTo(cx - 26, cy - 10, cx - 31, cy + 2); g.fill(); }
      else if (L.style === 'jabrik') { cap(0, L.hair); g.lineTo(cx + 6, cy - 9); g.lineTo(cx - 2, cy - 16); g.lineTo(cx - 10, cy - 8); g.lineTo(cx - 18, cy - 15); g.lineTo(cx - 31, cy); g.fill(); g.beginPath(); [-28, -14, 0, 14, 27].forEach((x, i) => { g.moveTo(cx + x - 10, cy - 24); g.lineTo(cx + x + 2 + i, cy - 47 + Math.abs(x) * .4); g.lineTo(cx + x + 11, cy - 22); }); g.fill(); }
      else if (L.style === 'ikal') { g.fillStyle = L.hair; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; el(g, cx + Math.cos(a) * 28, cy - 8 + Math.sin(a) * 24, 11); g.fill(); } el(g, cx, cy - 26, 24, 12); g.fill(); }
      else { cap(L.style === 'panjang' ? 16 : 4, L.hair); g.quadraticCurveTo(cx - 2, cy - 22, cx - 8, cy - 20); g.quadraticCurveTo(cx - 24, cy - 12, cx - 31, cy + (L.style === 'panjang' ? 16 : 4)); g.fill(); }
      if (L.style !== 'hijab') { g.strokeStyle = 'rgba(255,220,150,.35)'; g.lineWidth = 3.5; g.beginPath(); g.arc(cx + 2, cy - 4, 31, -1.35, -.5); g.stroke(); }
      if (L.glasses) { g.strokeStyle = '#3a2440'; g.lineWidth = 2.5; el(g, cx - 7, cy + 1, 9); g.stroke(); el(g, cx + 17, cy + 1, 9); g.stroke(); line(g, '#3a2440', 2.5, cx + 2, cy, cx + 8, cy); }
      /* tutup kepala */
      const hy = cy - 20, H = L.hat, C = L.hatC;
      if (H === 'caping') { g.fillStyle = 'rgba(60,20,70,.25)'; el(g, cx, hy + 5, 40, 7); g.fill(); g.fillStyle = lin(g, cx - 48, 0, cx + 48, 0, '#a8743f', '#e8bd74', '#ffe2a0'); g.beginPath(); g.moveTo(cx - 49, hy + 3); g.quadraticCurveTo(cx - 14, hy - 20, cx, hy - 38); g.quadraticCurveTo(cx + 14, hy - 20, cx + 49, hy + 3); g.quadraticCurveTo(cx, hy + 13, cx - 49, hy + 3); g.fill(); g.save(); g.clip(); for (let i = -4; i <= 4; i++) line(g, 'rgba(130,80,40,.35)', 1.6, cx, hy - 38, cx + i * 12, hy + 12); [[-20], [-6]].forEach(v => { g.strokeStyle = 'rgba(130,80,40,.35)'; g.beginPath(); g.moveTo(cx - 50, hy + v[0] + 14); g.quadraticCurveTo(cx, hy + v[0] + 22, cx + 50, hy + v[0] + 14); g.stroke(); }); g.restore(); }
      if (H === 'ember') { g.fillStyle = C; g.beginPath(); g.moveTo(cx - 40, hy + 8); g.quadraticCurveTo(cx - 28, hy - 2, cx - 25, hy - 18); g.quadraticCurveTo(cx, hy - 30, cx + 25, hy - 18); g.quadraticCurveTo(cx + 28, hy - 2, cx + 41, hy + 7); g.quadraticCurveTo(cx, hy + 1, cx - 40, hy + 8); g.fill(); g.strokeStyle = sh(C, -.35); g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 28, hy - 3); g.quadraticCurveTo(cx, hy - 9, cx + 28, hy - 3); g.stroke(); }
      if (H === 'kupluk') { g.fillStyle = C; g.beginPath(); g.moveTo(cx - 31, hy + 4); g.bezierCurveTo(cx - 32, hy - 32, cx + 32, hy - 32, cx + 32, hy + 3); g.fill(); g.fillStyle = sh(C, .3); rr(g, cx - 34, hy - 3, 69, 12, 6); g.fill(); el(g, cx, hy - 25, 8); g.fill(); }
      if (H === 'topi') { g.fillStyle = C; g.beginPath(); g.moveTo(cx - 31, hy + 4); g.bezierCurveTo(cx - 31, hy - 28, cx + 31, hy - 28, cx + 32, hy + 3); g.fill(); g.fillStyle = sh(C, -.25); g.beginPath(); g.moveTo(cx - 2, hy + 1); g.quadraticCurveTo(cx + 34, hy - 6, cx + 50, hy + 9); g.quadraticCurveTo(cx + 26, hy + 5, cx - 2, hy + 8); g.fill(); g.fillStyle = '#fff'; el(g, cx + 8, hy - 9, 6); g.fill(); }
      if (H === 'bandana') { g.fillStyle = C; g.beginPath(); g.moveTo(cx - 32, hy + 7); g.bezierCurveTo(cx - 32, hy - 26, cx + 32, hy - 26, cx + 32, hy + 5); g.quadraticCurveTo(cx, hy - 3, cx - 32, hy + 7); g.fill(); poly(g, cx - 30, hy + 3, cx - 48, hy - 2, cx - 44, hy + 12); g.fill(); g.fillStyle = '#fff'; [[-16, -4], [2, -10], [18, -4]].forEach(p => { el(g, cx + p[0], hy + p[1], 2.4); g.fill(); }); }
      if (H === 'kapten') { g.fillStyle = 'rgba(60,20,70,.25)'; el(g, cx + 4, hy + 6, 34, 6); g.fill(); g.fillStyle = lin(g, 0, hy - 36, 0, hy, '#ffffff', '#ffe9cf'); g.beginPath(); g.moveTo(cx - 30, hy - 4); g.bezierCurveTo(cx - 54, hy - 34, cx - 10, hy - 42, cx + 4, hy - 38); g.bezierCurveTo(cx + 44, hy - 40, cx + 50, hy - 20, cx + 32, hy - 4); g.closePath(); g.fill(); g.fillStyle = '#25356f'; rr(g, cx - 32, hy - 8, 66, 12, 3); g.fill(); g.strokeStyle = '#ffd447'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 31, hy - 7); g.lineTo(cx + 33, hy - 7); g.stroke(); g.fillStyle = '#151d44'; g.beginPath(); g.moveTo(cx - 18, hy + 3); g.quadraticCurveTo(cx + 18, hy - 1, cx + 44, hy + 10); g.quadraticCurveTo(cx + 14, hy + 13, cx - 18, hy + 3); g.fill(); g.strokeStyle = '#ffc62e'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(cx + 5, hy - 29); g.lineTo(cx + 5, hy - 12); g.moveTo(cx - 3, hy - 18); g.quadraticCurveTo(cx + 5, hy - 8, cx + 13, hy - 18); g.moveTo(cx, hy - 24); g.lineTo(cx + 10, hy - 24); g.stroke(); }
      if (H === 'mahkota') { g.fillStyle = lin(g, 0, hy - 30, 0, hy, '#fff0a0', '#ffc62e', '#e08a1e'); poly(g, cx - 28, hy + 2, cx - 33, hy - 24, cx - 15, hy - 11, cx, hy - 33, cx + 15, hy - 11, cx + 33, hy - 24, cx + 28, hy + 2); g.fill(); g.fillStyle = '#e5455a'; el(g, cx, hy - 6, 4); g.fill(); }

      /* ---- badan: 130..204, bawah y 62 ---- */
      g.save(); g.translate(130, 0); const bx = 37;
      const body = () => { g.beginPath(); g.moveTo(bx - 15, 16); g.quadraticCurveTo(bx, 11, bx + 15, 16); g.quadraticCurveTo(bx + 24, 20, bx + 23, 36); g.lineTo(bx + 23, 58); g.quadraticCurveTo(bx, 66, bx - 23, 58); g.lineTo(bx - 23, 36); g.quadraticCurveTo(bx - 24, 20, bx - 15, 16); g.closePath(); };
      const fit = L.fit, under = fit === 'overall' || fit === 'rompi' ? L.top2 : L.top; body(); g.fillStyle = under; g.fill(); g.save(); body(); g.clip();
      if (fit === 'belang') { g.fillStyle = L.top2; for (let y = 18; y < 66; y += 13) g.fillRect(0, y, 80, 6); }
      if (fit === 'batik') { g.fillStyle = L.top2; const r = U.rng(L.seed); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 10 + i * 17 + (j % 2) * 8, y = 18 + j * 13; for (let k = 0; k < 4; k++) { el(g, x + Math.cos(k * 1.57) * 3.6, y + Math.sin(k * 1.57) * 3.6, 2.6); g.fill(); } } line(g, sh(L.top, -.3), 2, bx, 14, bx, 66); }
      if (fit === 'overall') { g.fillStyle = L.pants; g.fillRect(0, 44, 80, 30); rr(g, bx - 13, 30, 26, 24, 4); g.fill(); line(g, L.pants, 5, bx - 10, 32, bx - 14, 12); line(g, L.pants, 5, bx + 10, 32, bx + 14, 12); g.fillStyle = '#ffd447'; el(g, bx - 9, 34, 2.5); g.fill(); el(g, bx + 9, 34, 2.5); g.fill(); }
      if (fit === 'rompi') { g.fillStyle = L.top; g.fillRect(0, 8, bx - 6, 60); g.fillRect(bx + 6, 8, 40, 60); g.fillStyle = sh(L.top, -.22); rr(g, bx - 20, 40, 12, 11, 2); g.fill(); rr(g, bx + 9, 40, 12, 11, 2); g.fill(); }
      if (fit === 'jashujan') { line(g, sh(L.top, -.28), 3, bx, 14, bx, 66); g.fillStyle = '#fff0d2'; [26, 38, 50].forEach(y => { el(g, bx + 5, y, 2.2); g.fill(); }); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(bx + 12, 18, 5, 40); }
      if (fit === 'hoodie') { g.fillStyle = sh(L.top, -.18); rr(g, bx - 13, 42, 26, 15, 6); g.fill(); line(g, '#fff', 2, bx - 5, 18, bx - 6, 31); line(g, '#fff', 2, bx + 5, 18, bx + 6, 31); }
      if (fit === 'kemeja') { line(g, sh(L.top, -.25), 2, bx, 14, bx, 66); g.fillStyle = sh(L.top, .35); poly(g, bx, 22, bx - 12, 12, bx, 12); g.fill(); poly(g, bx, 22, bx + 12, 12, bx, 12); g.fill(); }
      g.fillStyle = dim; g.fillRect(0, 0, 24, 70); g.fillStyle = rim; g.fillRect(bx + 20, 14, 5, 52); g.restore(); g.restore();

      /* ---- lengan ---- */
      const arm = (oy, dark) => { g.save(); g.translate(206, oy); const c = fit === 'rompi' || fit === 'overall' ? L.top2 : L.top, k = dark ? -.18 : 0; if (!long) { g.fillStyle = sh(L.skin, k); rr(g, 9.5, 10, 11, 32, 5); g.fill(); } g.fillStyle = sh(c, k); rr(g, 7.5, 3, 15, long ? 35 : 19, 7); g.fill(); if (fit === 'belang' && !dark) { g.fillStyle = L.top2; g.fillRect(8, 14, 14, 4); } g.fillStyle = sh(L.skin, k); el(g, 15, 43, 7.2); g.fill(); if (!dark) { g.fillStyle = 'rgba(255,220,150,.35)'; rr(g, 18, 6, 3, 26, 2); g.fill(); } g.restore(); }; arm(0); arm(60, 1);
      /* ---- kaki ---- */
      g.save(); g.translate(240, 0); g.fillStyle = L.shorts ? L.skin : L.pants; rr(g, 8, 2, 14, 32, 5); g.fill(); g.fillStyle = L.pants; rr(g, 6.5, 0, 17, L.shorts ? 17 : 26, 5); g.fill(); g.fillStyle = L.boots; if (L.shorts) { rr(g, 7, 33, 20, 7, 3.5); g.fill(); } else { rr(g, 7, 21, 16, 17, 4); g.fill(); rr(g, 7, 31, 21, 9, 4.5); g.fill(); } g.fillStyle = dim; g.fillRect(6, 0, 6, 40); g.restore();
    }, 2.5);
    const tx = {}; for (const k in F) tx[k] = new PIXI.Texture({ source: base.source, frame: new PIXI.Rectangle(...F[k]) }); tx.base = base; return tx;
  }

  function faces() {
    if (A.T.eyes) return; const B = (w, h, f) => A.bake(w, h, f, 2.5), { el, line } = A, D = '#33203a';
    A.T.eyes = {
      buka: B(44, 24, g => { [10, 34].forEach(x => { g.fillStyle = D; el(g, x, 12, 4.3, 5.6); g.fill(); g.fillStyle = '#fff'; el(g, x + 1.5, 9.6, 1.7); g.fill(); }); }),
      tutup: B(44, 24, g => { [10, 34].forEach(x => { g.strokeStyle = D; g.lineWidth = 2.6; g.beginPath(); g.arc(x, 9, 5, .5, 2.64); g.stroke(); }); }),
      senang: B(44, 24, g => { [10, 34].forEach(x => { g.strokeStyle = D; g.lineWidth = 3; g.beginPath(); g.arc(x, 15, 5.4, Math.PI + .25, -.25); g.stroke(); }); }),
      gigih: B(44, 24, g => { [10, 34].forEach((x, i) => { g.fillStyle = D; el(g, x, 13.5, 4.2, 4.8); g.fill(); g.fillStyle = '#fff'; el(g, x + 1.4, 11.8, 1.5); g.fill(); line(g, D, 3, i ? x - 6 : x + 6, 8, i ? x + 6 : x - 6, 4); }); })
    };
    A.T.mouths = {
      senyum: B(26, 18, g => { g.strokeStyle = D; g.lineWidth = 2.6; g.beginPath(); g.arc(13, 5, 6, .4, 2.74); g.stroke(); }),
      buka: B(26, 18, g => { g.fillStyle = '#7a2038'; g.beginPath(); g.moveTo(4, 4); g.quadraticCurveTo(13, 6, 22, 4); g.quadraticCurveTo(21, 17, 13, 17); g.quadraticCurveTo(5, 17, 4, 4); g.fill(); g.fillStyle = '#ff7f8f'; el(g, 13, 14, 5, 2.6); g.fill(); g.fillStyle = '#fff'; g.fillRect(7, 4.8, 12, 2.6); }),
      gigit: B(26, 18, g => { g.fillStyle = '#fff'; g.strokeStyle = D; g.lineWidth = 2.4; g.beginPath(); g.roundRect(6, 4, 15, 8, 3); g.fill(); g.stroke(); line(g, D, 1.4, 11, 4, 11, 12); line(g, D, 1.4, 16, 4, 16, 12); }),
      datar: B(26, 18, g => line(g, D, 2.6, 9, 8, 17, 8))
    };
  }

  /* teks yang dilukis ke tekstur, disimpan agar hemat */
  const labels = new Map();
  A.label = function (str, color = '#fff', size = 30, stroke = '#3a1838') {
    const key = str + color + size, hit = labels.get(key); if (hit) { labels.delete(key); labels.set(key, hit); return hit; }
    const m = A.label.ctx || (A.label.ctx = document.createElement('canvas').getContext('2d')), font = `800 ${size}px Grandstander, "Segoe UI", sans-serif`; m.font = font;
    const w = Math.ceil(m.measureText(str).width) + size * .5, h = size * 1.45;
    const t = A.bake(w, h, g => { g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = stroke; g.lineWidth = size * .26; g.strokeText(str, w / 2, h * .54); g.fillStyle = color; g.fillText(str, w / 2, h * .54); }, 1.5);
    labels.set(key, t); if (labels.size > 260) { const k = labels.keys().next().value, o = labels.get(k); labels.delete(k); setTimeout(() => o.destroy(true), 9000); } return t;
  };

  /* foto profil */
  const pics = new Map();
  DS.photo = function (url, cb) {
    if (!url) return; let p = pics.get(url);
    if (!p) { p = new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = url.startsWith('data:') ? url : DS.net && DS.net.server ? '/avatar?u=' + encodeURIComponent(url) : url; }); pics.set(url, p); p.catch(() => pics.delete(url)); if (pics.size > 300) pics.delete(pics.keys().next().value); }
    p.then(cb, () => {});
  };
  A.face = function (g, x, y, r, pl, im) {
    g.save(); A.el(g, x, y, r); g.clip();
    if (im) { const k = Math.min(im.width, im.height); g.drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, x - r, y - r, r * 2, r * 2); }
    else { const c = DS.lookFor(pl.id, pl.name); g.fillStyle = A.lin(g, 0, y - r, 0, y + r, sh(c.top, .25), sh(c.top, -.15)); g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = '#fff'; g.font = `900 ${r * 1.15}px Grandstander, "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = 'rgba(67,32,58,.6)'; g.lineWidth = r * .16; const ch = (Array.from(pl.name)[0] || '?').toUpperCase(); g.strokeText(ch, x, y + r * .1); g.fillText(ch, x, y + r * .1); }
    g.restore();
  };

  class Char {
    constructor(pl, world, opt = {}) {
      faces(); this.pl = pl; this.w = world; this.look = Object.assign(DS.lookFor(pl.id, pl.name), opt.look); if (pl.hat && !opt.look) this.look.hat = 'kapten';
      const c = this.c = new PIXI.Container(), T = A.T; this.tx = sheet(this.look);
      const S = (t, ax, ay) => { const s = new PIXI.Sprite(t); s.anchor.set(ax, ay); return s; }, X = this.tx;
      this.shadow = S(T.shadow, .5, .5); this.shadow.scale.set(.72, .6); this.shadow.y = 2;
      this.bodyC = new PIXI.Container();
      this.legA = S(X.leg, .5, .04); this.legB = S(X.leg, .5, .04); this.legA.position.set(-9, -36); this.legB.position.set(8, -36); this.legA.tint = 0xcfc0dc;
      this.up = new PIXI.Container(); this.up.y = -34;
      this.torso = S(X.torso, .5, .93); this.armB = S(X.arm2, .5, .14); this.armB.position.set(-19, -37); this.armF = S(X.arm, .5, .14); this.armF.position.set(19, -37);
      this.head = new PIXI.Container(); this.head.y = -43; const h = S(X.head, .5, .857); this.headS = h;
      this.eyes = S(T.eyes.buka, .5, .5); this.eyes.position.set(6, -28); this.mouth = S(T.mouths.senyum, .5, .5); this.mouth.position.set(6, -13); this.head.addChild(h, this.eyes, this.mouth);
      this.up.addChild(this.armB, this.torso, this.head, this.armF); this.bodyC.addChild(this.legA, this.legB, this.up); c.addChild(this.shadow, this.bodyC);
      this.fishS = S(T.fish.teri, .5, .5); this.fishS.visible = false; c.addChild(this.fishS);
      this.dir = 1; this.scale = opt.scale || 1; this.state = 'idle'; this.t = U.rand(9); this.st = 0; this.blink = U.rand(1, 4); this.armR = .2; this.armL = .1; this.rodA = -1.35; this.bend = 0; this.rod = !opt.noRod; this.x = opt.x || 0; this.y = opt.y || 0; this.lift = 0; this.dead = false; this.hopT = 0; this.act = null; this.actT = U.rand(2, 7); this.hr = 0; this.hv = 0; this.ex = 0; this.ey = 0; this.gl = 0; this.fall = 0; this.takut = 0;
      if (!opt.noPlate) this.makePlate();
    }
    rebuild() { const o = this.tx; this.look.hat = this.pl.hat ? 'kapten' : this.look.hat; const X = this.tx = sheet(this.look); this.headS.texture = X.head; this.torso.texture = X.torso; this.armF.texture = X.arm; this.armB.texture = X.arm2; this.legA.texture = this.legB.texture = X.leg; o.base.destroy(true); this.rodPulse = 1; }
    /* papan nama dengan foto */
    makePlate() {
      const p = this.plate = new PIXI.Container(); this.plateS = new PIXI.Sprite(); this.plateS.anchor.set(.5, 1); p.addChild(this.plateS);
      this.bar = new PIXI.Sprite(A.T.white); this.bar.height = 4; this.bar.anchor.set(0, .5); this.bar.tint = 0x7fe3a0; p.addChild(this.bar); this.paintPlate(); this.pa = 0; this.px = this.x; this.paGoal = 0; this.plate.scale.set(.75); this.plate.alpha = 0; DS.photo(this.pl.avatar, im => { if (!this.dead) { this.img = im; this.paintPlate(); } });
    }
    paintPlate() {
      const pl = this.pl, old = this.plateS.texture, now = DS.game ? DS.game.now : 0, gold = pl.goldUntil > now, x2 = pl.x2Until > now; this.plateKey = '' + gold + x2;
      const m = A.label.ctx || (A.label.ctx = document.createElement('canvas').getContext('2d')); m.font = '800 25px Grandstander, "Segoe UI", sans-serif'; const lv = DS.cfg.ingatan && pl.lv > 1 ? pl.lv : 0; let nm = pl.name; const ch = Array.from(nm); const lw = lv ? 18 + 13 * String(lv).length : 0, lebar = Math.min(130, 160 - lw); while (m.measureText(nm).width > lebar && ch.length > 2) { ch.pop(); nm = ch.join('').trim() + '…'; }
      const tw = m.measureText(nm).width, w = 46 + tw + 14 + lw, h = 44; this.pw = w;
      this.plateS.texture = A.bake(w + 6, h + 6, g => {
        g.translate(3, 3); g.fillStyle = 'rgba(50,14,60,.35)'; A.rr(g, 1, 5, w, 36, 10); g.fill();
        const base = gold ? '#f0b23c' : pl.gift ? '#c9704a' : '#8a5040'; A.rr(g, 0, 3, w, 35, 10); g.fillStyle = A.lin(g, 0, 3, 0, 38, sh(base, .22), base, sh(base, -.22)); g.fill(); g.strokeStyle = gold ? '#fff0a8' : '#4a2434'; g.lineWidth = 2.5; g.stroke();
        A.el(g, 21, 21, 20.5); g.fillStyle = gold ? '#fff0a8' : '#fff3dd'; g.fill(); A.face(g, 21, 21, 17.5, pl, this.img);
        g.font = m.font; g.textBaseline = 'middle'; g.fillStyle = gold ? '#4a2010' : '#fff6e0'; g.fillText(nm, 47, 22.5); if (lv) { const lx = 47 + tw + 8, wl = lw - 4; g.fillStyle = lv >= 30 ? '#ffd447' : lv >= 15 ? '#d58bff' : lv >= 6 ? '#5fd3ff' : '#9dffb0'; A.rr(g, lx, 9, wl, 23, 7); g.fill(); g.fillStyle = '#2b1746'; g.font = '900 20px Grandstander, sans-serif'; g.textAlign = 'center'; g.fillText(lv, lx + wl / 2, 22.5); g.textAlign = 'left'; g.font = m.font; }
        if (x2) { g.fillStyle = '#12806f'; A.rr(g, 1, 23, 40, 22, 9); g.fill(); g.fillStyle = '#2fd6c0'; A.rr(g, 2.5, 24, 37, 19, 8); g.fill(); g.fillStyle = '#063b34'; g.font = '900 19px Grandstander, sans-serif'; g.textAlign = 'center'; g.fillText('x2', 21, 35); g.textAlign = 'left'; }
      }, 2);
      if (old && old !== PIXI.Texture.EMPTY) old.destroy(true); this.bar.position.set(-w / 2 + 46, -7);
    }
    say(text) {
      if (this.bub) this.bub.destroy({ children: true, texture: true, textureSource: true }); const b = this.bub = DS.bubble(text, 220, 22); b.position.set(U.clamp(this.x, DS.AREA.kiri + 130, DS.AREA.kanan - 130), this.y - 160 * this.scale); this.bubT = 4.5; this.w.L.top.addChild(b);
      if (DS.game) DS.game.chars.forEach(c => { if (c !== this && c.bub && c.bubT > .3 && Math.abs(c.x - this.x) < 230 && Math.abs(c.y - this.y) < 110) c.bubT = .3; });
    }
    set(s) { this.state = s; this.st = 0; this.act = null; }
    /* gerak kecil saat santai: lambai, garuk, regang, ketuk, tepuk */
    lakukan(n, d) { if (this.state === 'idle' || this.state === 'wait') this.act = { n, d, t: 0 }; }
    get hand() { const a = this.armR, L = 36, s = this.scale; const ux = 19 + -Math.sin(a) * L * -1, uy = -34 - 37 + Math.cos(a) * L; return { x: this.x + this.dir * ux * s, y: this.y + (uy + this.lift) * s }; }
    get tip() { const h = this.hand, L = 104 * this.scale, a = this.rodA; return { x: h.x + Math.cos(a) * L * this.dir, y: h.y + Math.sin(a) * L + this.bend * 34 * this.scale }; }
    update(dt) {
      const t = this.t += dt; this.st += dt; const s = this.state, k = this.st; let aR = .35, aL = .12, rod = -1.32, bend = 0, lift = 0, lean = 0, eye = 'buka', mou = 'senyum', la = 0, lb = 0, hr = Math.sin(t * 1.1) * .03;
      this.blink -= dt; if (this.blink < 0) this.blink = U.rand(2, 5); if (this.blink < .13) eye = 'tutup';
      let sq = 0, roll = 0; if (s === 'walk') { const p = t * 11; la = Math.sin(p) * .72; lb = -la; lift = -Math.abs(Math.cos(p)) * 6; sq = -Math.abs(Math.sin(p)) * .05 + .02; roll = Math.sin(p) * .035; aL = Math.sin(p) * .75; aR = .9 + Math.sin(p) * .14; rod = -1.9 + Math.cos(p * 2) * .03; lean = .07; }
      else if (s === 'jatuh') { const e = U.out(U.clamp(k / .45)); roll = -1.35 * e * (k < 2.1 ? 1 : 1 - U.clamp((k - 2.1) / .5)); lift = -Math.sin(U.clamp(k / .45) * Math.PI) * 26 + 6 * e; aR = 2.4 + Math.sin(t * 20) * .3 * (1 - e); aL = 2.2; la = .7 * e; lb = -.4 * e; eye = k < .5 ? 'buka' : 'tutup'; mou = 'buka'; rod = -.3; }
      else if (s === 'cast') { const q = U.clamp(k / .85); if (q < .45) { const e = U.ease(q / .45); aR = U.lerp(.4, 2.9, e); rod = U.lerp(-1.3, -2.5, e); lean = -.12 * e; } else { const e = U.out((q - .45) / .55); aR = U.lerp(2.9, 1.25, e); rod = U.lerp(-2.5, -.62, e); bend = Math.sin(e * Math.PI) * .8; lean = U.lerp(-.12, .1, e); } mou = 'buka'; aL = .5; }
      else if (s === 'wait') { aR = 1.2 + Math.sin(t * 1.6) * .05; aL = .5 + Math.sin(t * .9) * .08; lb = Math.max(0, Math.sin(t * 6)) * (Math.sin(t * .5 + this.x) > .3 ? .16 : 0); rod = -.66 + Math.sin(t * 1.6) * .025; hr = Math.sin(t * .8) * .07; mou = k > 3.5 ? 'datar' : 'senyum'; }
      else if (s === 'pull') { const j = Math.sin(t * 26) * .05; aR = 1.55 + j; aL = 1.35 - j; rod = -1.02 + j; bend = 1; lean = -.17 + j * .4; eye = 'gigih'; mou = 'gigit'; la = -.18 + j; lb = .2; lean += Math.sin(t * 7) * .06; sq = Math.sin(t * 14) * .02; }
      else if (s === 'tug') { const q = U.clamp(k / .5), e = Math.sin(q * Math.PI), j = Math.sin(t * 24) * .03; aR = 1.5 + e * .5 + j; aL = 1.3 + e * .4; rod = -1.15 - e * .35 + j; bend = -.25 - e * .3; lean = -.08 - e * .34; roll = -e * .06; sq = -e * .05; eye = 'gigih'; mou = e > .1 ? 'gigit' : 'datar'; la = -.15; lb = .16; lift = -e * 5; }
      else if (s === 'cheer') { const p = t * 9; lift = -Math.abs(Math.sin(p)) * 19; sq = Math.abs(Math.sin(p)) * .07 - .03; la = Math.sin(p) * .22; lb = -la; aR = 2.75 + Math.sin(p) * .22; aL = 2.75 - Math.sin(p) * .22; if (this.fishS.visible) { aR = 1.05 + Math.sin(p) * .1; aL = -.75 - Math.sin(p) * .1; lift *= .6; } eye = 'senang'; mou = 'buka'; rod = -1.75 + Math.sin(p) * .1; hr = Math.sin(p) * .08; }
      else if (s === 'sad') { aR = .1; aL = .05; hr = .2 + Math.sin(t * 2) * .03; lean = .1; sq = -.03; mou = 'datar'; eye = Math.sin(t * .9) > 0 ? 'tutup' : 'buka'; rod = -.95; }
      else if (s === 'counter') { aR = .7 + Math.sin(t * 2) * .12; aL = .3; hr = Math.sin(t * 1.4) * .08; mou = Math.sin(t * .7) > .5 ? 'buka' : 'senyum'; }
      else { aR = .55 + Math.sin(t * 1.7) * .04; lift = Math.sin(t * 2.1) * .8; hr = Math.sin(t * .7) * .08; }
      // gerak santai dan reaksi
      if (s === 'idle') { this.actT -= dt; if (this.actT < 0 && !this.act) { this.actT = U.rand(5, 12); this.lakukan(U.pick(['lambai', 'garuk', 'regang', 'ketuk', 'ketuk']), U.rand(1.4, 2.2)); } }
      const A2 = this.act; if (A2) { A2.t += dt; const z = Math.sin(U.clamp(A2.t / A2.d) * Math.PI), w = Math.min(1, z * 2.2); if (A2.n === 'lambai') { aL = U.lerp(aL, 2.55 + Math.sin(t * 12) * .32, w); eye = 'senang'; mou = 'buka'; hr += .09 * w; } else if (A2.n === 'garuk') { aL = U.lerp(aL, 2.75 + Math.sin(t * 22) * .09, w); hr -= .13 * w; mou = 'datar'; } else if (A2.n === 'regang') { aL = U.lerp(aL, 2.95, w); aR = U.lerp(aR, 2.6, w); lean -= .09 * w; sq = .05 * w; eye = 'tutup'; mou = 'buka'; } else if (A2.n === 'ketuk') { lb = Math.max(0, Math.sin(t * 13)) * .24 * w; hr += Math.sin(t * 6.5) * .06 * w; } else if (A2.n === 'tepuk') { const cl = Math.sin(t * 17); aR = 1.15 + cl * .2; aL = -.85 - cl * .2; lift = -Math.abs(Math.sin(t * 8)) * 6; eye = 'senang'; mou = 'buka'; } if (A2.t > A2.d) this.act = null; }
      if (this.takut > 0 && s !== 'jatuh') { this.takut -= dt; const z = Math.min(1, this.takut * 3); sq = -.14 * z; aL = U.lerp(aL, 2.4 + Math.sin(t * 40) * .08, z); hr = Math.sin(t * 38) * .05 * z; mou = 'buka'; lift = 3 * z; }
      const angin = this.w.storm; if (angin > .3 && s !== 'jatuh') { roll += (Math.sin(t * 2.3 + this.x) * .025 + .02) * angin * this.dir; }
      if (this.hopT > 0) { la = .5; lb = -.4; aL = 2.2; mou = 'buka'; }
      const f = 1 - Math.exp(-16 * dt); this.armR += (aR - this.armR) * f; this.armL += (aL - this.armL) * f; this.rodA += (rod - this.rodA) * f; this.bend += (bend - this.bend) * f; this.lean = (this.lean || 0) + (lean - (this.lean || 0)) * f; this.lift += (lift - this.lift) * Math.min(1, f * 1.6);
      this.armF.rotation = -this.armR; this.armB.rotation = this.armL; this.legA.rotation = la; this.legB.rotation = lb; this.up.rotation = this.lean; this.up.scale.y = 1 + Math.sin(t * 2.1) * .012; this.bodyC.y = this.lift;
      // kepala mengikuti badan dengan pegas, mata melirik
      const acc = (hr - this.lean * .55 - roll * .5 - this.hr) * 90 - this.hv * 11; this.hv += acc * dt; this.hr += this.hv * dt; this.hr = U.clamp(this.hr, -.5, .5); this.head.rotation = this.hr; this.head.y = -43 - (this.lift - (this.liftL || 0)) * .5; this.liftL = U.to(this.liftL || 0, this.lift, 14, dt);
      this.sq = U.to(this.sq || 0, sq, 20, dt); this.roll = U.to(this.roll || 0, roll, 13, dt); this.bodyC.scale.set(1 - this.sq * .7, 1 + this.sq); this.bodyC.rotation = this.roll;
      this.gl -= dt; if (this.gl < 0) { this.gl = U.rand(1, 3.2); this.gx0 = U.pick([-3, 0, 0, 2.5]); this.gy0 = U.pick([-1, 0, 0, 1.5]); } const b = this.bob, lx = s === 'wait' && b ? 2 : s === 'tug' ? 1.5 : this.gx0 || 0, ly = s === 'wait' && b ? 2.4 : s === 'tug' ? -2.4 : this.gy0 || 0; this.ex = U.to(this.ex, lx, 9, dt); this.ey = U.to(this.ey, ly, 9, dt); this.eyes.position.set(6 + this.ex, -28 + this.ey); this.eyes.scale.set(this.takut > 0 ? 1.18 : 1);
      if (this.pl.goldUntil > (DS.game ? DS.game.now : 0) && Math.random() < dt * 2.2) this.w.fx.add({ add: true, tex: A.T.spark, tint: 0xffe27a, x: this.x + U.rand(-34, 34) * this.scale, y: this.y - U.rand(10, 120) * this.scale, vy: -20, life: .8, s0: .32, s1: .02, vr: 3 });
      this.eyes.texture = A.T.eyes[eye]; this.mouth.texture = A.T.mouths[mou];
      this.c.position.set(this.x, this.y); this.c.scale.set(this.scale * this.dir, this.scale); this.shadow.alpha = 1 + this.lift * .02;
      if (this.fishS.visible) { this.fishS.position.set(8, -58 + this.lift); this.fishS.rotation = -.25 + Math.sin(t * 14) * .12; }
      if (this.plate) {
        const now = DS.game ? DS.game.now : 0; const key = '' + (this.pl.goldUntil > now) + (this.pl.x2Until > now); if (key !== this.plateKey) this.paintPlate();
        this.pa = U.to(this.pa, this.paGoal, this.paGoal ? 9 : 22, dt); this.plate.alpha = this.pa < .04 ? 0 : this.pa; this.plate.position.set(this.px, this.plateY);
        const cd = this.pl.readyAt - now, T = DS.cfg.jedaPancingDetik; this.bar.visible = cd > 0 && this.pl.readyAt > 0; if (this.bar.visible) this.bar.width = Math.max(1, (this.pw - 56) * (1 - cd / T));
      }
      if (this.bub) { this.bubT -= dt; const bw = this.bub.texture.width / 2; this.bub.position.set(U.clamp(this.x, DS.AREA.kiri + bw, DS.AREA.kanan - bw), this.plate ? this.plate.y - 36 : this.y - 150 * this.scale); this.bub.alpha = U.clamp(this.bubT * 3); this.bub.scale.set(U.out(U.clamp((4.5 - this.bubT) * 5))); if (this.bubT <= 0) { this.bub.destroy({ children: true, texture: true, textureSource: true }); this.bub = null; } }
    }
    drawRod(g) {
      if (!this.rod) return; const h = this.hand, p = this.tip, gold = this.pl.goldUntil > (DS.game ? DS.game.now : 0), s = this.scale, a = this.rodA, bx = h.x - Math.cos(a) * 16 * s * this.dir, by = h.y - Math.sin(a) * 16 * s, mx = U.lerp(h.x, p.x, .55), my = U.lerp(h.y, p.y, .55) - this.bend * 16 * s;
      g.moveTo(bx, by).quadraticCurveTo(mx, my, p.x, p.y).stroke({ width: 5.5 * s, color: gold ? 0xb8741a : 0x5a2f36, cap: 'round' }); g.moveTo(bx, by - 1).quadraticCurveTo(mx, my - 1, p.x, p.y).stroke({ width: 2.6 * s, color: gold ? 0xffe27a : 0xd99a5e, cap: 'round' }); g.circle(h.x + 4 * this.dir, h.y + 5 * s, 5 * s).fill(gold ? 0xffd447 : 0x4a5a80);
    }
    destroy() { this.dead = true; if (this.bub) this.bub.destroy({ children: true, texture: true, textureSource: true }); this.c.destroy({ children: true }); if (this.plate) { const t = this.plateS.texture; this.plate.destroy({ children: true }); if (t !== PIXI.Texture.EMPTY) t.destroy(true); } this.tx.base.destroy(true); }
  }
  DS.Char = Char;

  /* balon kata */
  DS.bubble = function (text, max = 300, size = 24, big) {
    const m = A.label.ctx || (A.label.ctx = document.createElement('canvas').getContext('2d')), font = `800 ${size}px Grandstander, "Segoe UI", sans-serif`; m.font = font;
    const rows = ['']; text.split(' ').forEach(w => { const c = rows[rows.length - 1], n = c ? c + ' ' + w : w; if (m.measureText(n.replace(/\*/g, '')).width > max && c) rows.push(w); else rows[rows.length - 1] = n; });
    const w = Math.max(...rows.map(r => m.measureText(r.replace(/\*/g, '')).width)) + size * 1.4, lh = size * 1.22, h = rows.length * lh + size * .9;
    const s = new PIXI.Sprite(A.bake(w + 8, h + 24, g => { g.translate(4, 3); const p = d => { A.rr(g, 0, d, w, h, Math.min(20, h / 2)); g.moveTo(w / 2 - 11, h + d - 1); g.lineTo(w / 2 - 2, h + 15 + d); g.lineTo(w / 2 + 11, h + d - 1); }; g.fillStyle = 'rgba(50,14,70,.3)'; p(4); g.fill(); g.fillStyle = '#fffaf0'; p(0); g.fill(); g.font = font; g.textBaseline = 'middle'; rows.forEach((r, i) => { let x = (w - m.measureText(r.replace(/\*/g, '')).width) / 2, on = false; r.split(/(\*)/).forEach(b => { if (b === '*' && (text.match(/\*/g) || []).length % 2 === 0 && !text.includes('***')) { on = !on; return; } g.fillStyle = on ? '#d9363e' : '#43233f'; g.fillText(b, x, size * .52 + lh * (i + .5)); x += m.measureText(b).width; }); }); }, 2)); s.anchor.set(.5, 1); return s;
  };
})();
