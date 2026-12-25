/* Membaca pola dari beberapa LIVE dan menyusunnya menjadi saran. Saran lintas LIVE baru muncul bila datanya cukup. */
const A = n => Math.round(n || 0).toLocaleString('id-ID'), D = n => (n || 0).toLocaleString('id-ID', { maximumFractionDigits: 1 }), dua = n => String(n).padStart(2, '0');
const MIN = 15, CUKUP = 3;   // LIVE minimal 15 menit, dan minimal 3 LIVE

/* angka ringkas satu sesi; disimpan di ringkasan.json supaya laporan lama tidak perlu dibaca ulang */
function pola(s) {
  const akhir = s.akhir || s.terakhir, menit = Math.floor((akhir - s.mulai) / 60000) + 1, jam = {}; for (let m = 0; m < menit; m++) { const h = new Date(s.mulai + m * 60000).getHours(), k = s.menit.get(m), j = jam[h] = jam[h] || { menit: 0, komen: 0, koin: 0 }; j.menit++; if (k) { j.komen += k.komen; j.koin += k.koin; } }
  const T = []; for (let m = 0; m < menit; m++) { const k = s.menit.get(m); if (k && k.tonton) T.push([m, k.tonton]); }
  const bos = {}; s.bos.forEach((b, n) => { bos[n] = { kali: b.kali, detik: Math.round(b.detik), komen: b.komen, kalah: b.kalah }; });
  return { menit, jam, bos, turun: turun(T), puncak: T.length ? T.reduce((a, b) => b[1] > a[1] ? b : a) : null };
}
/* penurunan penonton terbesar dalam jendela 5 menit, setelah dihaluskan 3 titik */
function turun(T) {
  if (T.length < 8) return null; const H = T.map((q, i) => { const w = T.slice(Math.max(0, i - 1), i + 2); return [q[0], w.reduce((a, b) => a + b[1], 0) / w.length]; }); let b = null;
  for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length && H[j][0] - H[i][0] <= 5; j++) { const d = H[i][1] - H[j][1]; if (!b || d > b.d) b = { d, m: H[i][0], sampai: H[j][0], dari: Math.round(H[i][1]), ke: Math.round(H[j][1]) }; }
  return b && b.d >= 3 && b.d >= b.dari * .2 ? { m: b.m, sampai: b.sampai, dari: b.dari, ke: b.ke } : null;
}
const nengah = L => { const a = L.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };

/* L = daftar ringkasan (terbaru dulu), masing-masing dengan .pola. Hasil: [{ judul, isi }] */
function lintas(L, cfg) {
  L = L.filter(r => r.pola && r.pola.menit >= MIN && r.status !== 'berlangsung').slice(0, 30); const out = [], n = L.length; if (n < CUKUP) return { n, saran: out };
  const jam = {}; let tm = 0, tk = 0; L.forEach(r => { for (const h in r.pola.jam) { const j = r.pola.jam[h], o = jam[h] = jam[h] || { menit: 0, komen: 0, kali: 0 }; o.menit += j.menit; o.komen += j.komen; if (j.menit >= 10) o.kali++; tm += j.menit; tk += j.komen; } });
  const rata = tk / Math.max(1, tm), J = Object.entries(jam).filter(q => q[1].kali >= 2 && q[1].menit >= 30).map(([h, o]) => ({ h: +h, r: o.komen / o.menit, kali: o.kali })).sort((a, b) => b.r - a.r);
  if (J.length >= 2 && J[0].r >= rata * 1.25 && rata > .2) out.push({ judul: `Jam ${dua(J[0].h)}.00 sampai ${dua((J[0].h + 1) % 24)}.00 paling ramai`, isi: `${D(J[0].r)} komentar per menit, rata-rata seluruh LIVE ${D(rata)}. Coba mulai sekitar pukul ${dua((J[0].h + 23) % 24)}.30 supaya penonton sudah terkumpul saat jam itu tiba.` });
  else if (J.length === 1 || Object.keys(jam).length === 1) out.push({ judul: 'Jam terbaik belum bisa dibandingkan', isi: 'Semua LIVE Anda ada di jam yang hampir sama. Coba sekali atau dua kali di jam lain supaya ada pembandingnya.' });
  const bos = {}; L.forEach(r => { for (const k in r.pola.bos) { const b = r.pola.bos[k], o = bos[k] = bos[k] || { kali: 0, detik: 0, komen: 0, kalah: 0 }; for (const q in o) o[q] += b[q]; } }); const B = Object.entries(bos).filter(q => q[1].kali >= 4 && q[1].detik > 60).map(([nama, o]) => ({ nama, r: o.komen / (o.detik / 60), kali: o.kali })).sort((a, b) => b.r - a.r);
  if (B.length >= 2 && B[0].r >= B[B.length - 1].r * 1.2) out.push({ judul: `${B[0].nama} paling memancing komentar`, isi: `${D(B[0].r)} komentar per menit, ${B[B.length - 1].nama} hanya ${D(B[B.length - 1].r)}. Tulis bos itu dua kali di "urutanBos" dalam config.json supaya lebih sering muncul.` });
  const kali = Object.values(bos).reduce((a, b) => a + b.kali, 0), kalah = Object.values(bos).reduce((a, b) => a + b.kalah, 0);
  if (kali >= 8 && !cfg.sutradara) { const p = kalah / kali; if (p < .4) out.push({ judul: 'Bos terlalu kuat', isi: `Penonton hanya menang ${A(p * 100)}% dari ${kali} pertarungan. Nyalakan Sutradara otomatis di panel, atau turunkan "kekuatanBos" menjadi ${D((cfg.kekuatanBos || 1) * .7)}.` }); else if (p > .95) out.push({ judul: 'Bos terlalu lemah', isi: `Penonton menang di hampir semua dari ${kali} pertarungan. Nyalakan Sutradara otomatis, atau naikkan "kekuatanBos" menjadi ${D((cfg.kekuatanBos || 1) * 1.4)}.` }); }
  const Tn = L.map(r => r.pola.turun).filter(Boolean), Pk = L.map(r => r.pola.puncak).filter(Boolean);
  if (Tn.length >= CUKUP) { const m = nengah(Tn.map(t => t.m)), dekat = Tn.filter(t => Math.abs(t.m - m) <= 12).length; if (dekat >= Math.max(3, Tn.length * .6)) out.push({ judul: `Penonton sering pergi sekitar menit ke-${m}`, isi: `Terjadi di ${dekat} dari ${Tn.length} LIVE yang penontonnya turun tajam. Siapkan sesuatu tepat sebelum menit itu: sapa penonton satu per satu, atau ajak mengejar target bersama.` }); }
  if (Pk.length >= CUKUP) { const m = nengah(Pk.map(p => p[0])), akhir = nengah(L.map(r => r.pola.menit)); if (m < akhir * .35 && akhir >= 45) out.push({ judul: `Puncak penonton datang awal, sekitar menit ke-${m}`, isi: 'Setelah itu jumlahnya tidak naik lagi. Ajakan share paling berguna di menit-menit sebelum puncak.' }); }
  const S = L.reduce((a, r) => a + r.n.share, 0) / n, t = Number(cfg.targetShare) || 0; if (cfg.targetBersama && t) { if (S < t * .6) out.push({ judul: 'Target share terlalu tinggi', isi: `Rata-rata hanya ${D(S)} share per LIVE, targetnya ${A(t)}. Turunkan "targetShare" menjadi sekitar ${Math.max(3, Math.round(S * .7))} supaya bos emas sempat muncul.` }); else if (S > t * 5) out.push({ judul: 'Target share terlalu mudah', isi: `Rata-rata ${D(S)} share per LIVE, jadi bos emas muncul sekitar ${A(S / t)} kali. Naikkan "targetShare" menjadi ${Math.round(S / 2.5)} supaya tetap istimewa.` }); }
  return { n, saran: out };
}
/* pengamatan dari satu LIVE saja, dibanding rata-rata LIVE sebelumnya bila ada */
function sesi(s, p, lalu) {
  const out = [], per = (r, k) => r.n[k] / Math.max(1, r.pola.menit), L = lalu.filter(r => r.pola && r.pola.menit >= MIN && r.status !== 'berlangsung' && r.id !== s.id).slice(0, 10); if (p.menit < MIN) return out;
  if (L.length >= 2) { const kini = { n: s.n, pola: p }, B = [['komen', 'Komentar'], ['share', 'Share'], ['follow', 'Follow baru'], ['koin', 'Koin gift']].map(([k, nm]) => { const r = L.reduce((a, x) => a + per(x, k), 0) / L.length, v = per(kini, k); return r * 60 >= 1 ? { nm, d: (v / r - 1) * 100 } : null; }).filter(q => q && Math.abs(q.d) >= 15); if (B.length) out.push({ judul: `Dibanding ${L.length} LIVE sebelumnya, per menit siaran`, isi: B.map(q => `${q.nm} ${q.d > 0 ? 'naik' : 'turun'} ${A(Math.abs(q.d))}%`).join(', ') + '.' }); }
  if (p.turun) out.push({ judul: `Penonton turun paling tajam di menit ke-${p.turun.m} sampai ${p.turun.sampai}`, isi: `Dari sekitar ${A(p.turun.dari)} menjadi ${A(p.turun.ke)} orang. Tonton ulang bagian itu untuk melihat apa yang sedang terjadi.` });
  const B = Object.entries(p.bos).filter(q => q[1].detik >= 40).map(([nama, b]) => ({ nama, r: b.komen / (b.detik / 60) })).sort((a, b) => b.r - a.r), tm = s.n.komen / p.menit; if (B[0] && B[0].r > tm * 1.3 && s.n.komen >= 20) out.push({ judul: `${B[0].nama} paling ramai dikomentari`, isi: `${D(B[0].r)} komentar per menit selama ia muncul, rata-rata LIVE ini ${D(tm)}.` });
  if (!s.n.share && s.n.komen >= 20) out.push({ judul: 'Belum ada yang membagikan LIVE', isi: 'Sebutkan keuntungannya di dalam game: share membuat pemancing naik perahu dengan poin dua kali lipat.' }); return out;
}
module.exports = { pola, lintas, sesi, CUKUP, MIN };
