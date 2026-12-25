/* Alat bantu kecil dan konstanta tata letak (kanvas 1080 x 1920) */
(function () {
  const DS = window.DS = window.DS || {};
  const AR = DS.AREA; DS.W = 1080; DS.H = 1920; DS.HZ = AR.bawah - 670;   // HZ = garis cakrawala
  // tiga dermaga: y kaki pemancing, skala, ujung kanan, geser antar baris
  // s = ukuran pemancing saat penuh, ps = ukuran dermaga
  DS.ROWS = [{ y: AR.bawah - 470, s: .64, ps: .72, end: AR.kanan + 40 }, { y: AR.bawah - 324, s: .68, ps: .77, end: AR.kanan + 62 }, { y: AR.bawah - 178, s: .72, ps: .82, end: AR.kanan + 84 }];
  DS.CAM = 150;                                            // geser kamera saat bos muncul di depan dermaga
  DS.BOAT = { y: AR.bawah - 40, s: .72, x: [0, 1, 2, 3, 4].map(i => AR.kiri + 88 + i * (AR.kanan - AR.kiri - 176) / 4) };
  const U = DS.U = {
    lerp: (a, b, t) => a + (b - a) * t,
    clamp: (v, a = 0, b = 1) => v < a ? a : v > b ? b : v,
    rand: (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a),
    pick: a => a[Math.floor(Math.random() * a.length)],
    ease: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    out: t => 1 - Math.pow(1 - t, 3),
    back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    to: (v, goal, rate, dt) => goal + (v - goal) * Math.exp(-rate * dt),
    rng(seed) { let s = seed >>> 0 || 1; return (a = 1, b) => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0; let t = s ^ s >>> 13; t = Math.imul(t, 3266489917); t = ((t ^ t >>> 16) >>> 0) / 4294967296; return b === undefined ? t * a : a + t * (b - a); }; },
    fmt: n => Math.round(n).toLocaleString('id-ID'),
    mix(a, b, t) { const f = s => U.lerp(a >> s & 255, b >> s & 255, t) & 255; return f(16) << 16 | f(8) << 8 | f(0); },
    shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = s => { const c = n >> s & 255; return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k); }; return '#' + (1 << 24 | f(16) << 16 | f(8) << 8 | f(0)).toString(16).slice(1); }
  };
})();
