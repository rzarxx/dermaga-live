/* Uji fitur pintar tanpa browser dan tanpa model suara. Jalankan: npm test */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const { namaUcap, terbilang, Host, TETAP } = require('../pintar/host.js'), { Ingatan } = require('../pintar/ingatan.js'), { Target, level, gelar } = require('../public/js/kemajuan.js'), { Penjaga } = require('../pintar/penjaga.js'), { lintas, pola } = require('../pintar/saran.js'), { makeFilter, create } = require('../public/js/pipeline.js');
const saring = makeFilter(''), tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'dermaga-')), J = 3600000, H = 24 * J;
test('nama penonton dirapikan sebelum diucapkan, nama kasar dan acak dilewati', () => {
  const N = { 'Rina Laut': 'Rina Laut', 'xX_r4ka99': 'Raka', '🔥BUDI🔥': 'Budi', user82374: '', qwrtpsdf: '', Bajingan: '', 'kon tol': '', 'k0nt0l99': '', 'siti.aminah.official': 'Siti Aminah', '李雷': '' };
  for (const k in N) assert.equal(namaUcap(k, saring.nameOk), N[k], k); assert.equal(terbilang(2350), 'dua ribu tiga ratus lima puluh');
});
test('host: gift besar didahulukan, kalimat basi dibuang, tidak bicara saat dimatikan', async () => {
  const kata = [], cfg = { host: true }, suara = { siap: true, antre: [], buat: t => Promise.resolve({ kunci: 'a', detik: .01, teks: t }) }, h = new Host({ suara, cfg, cast: o => kata.push(o.teks), audio: '/x', log() {} }); h.sibuk = true;
  const u = { id: 'a', name: 'Rina' }; h.event({ type: 'chat', user: u }); h.event({ type: 'gift', user: { id: 'b', name: 'Budi' }, level: 6, total: 10000 }); h.kejadian({ j: 'bos' }); h.antre.push({ bagian: ['basi'], prio: 99, basi: Date.now() - 1 }); h.sibuk = false; await h.lanjut(); await new Promise(r => setTimeout(r, 500));
  assert.equal(kata[0], 'Terima kasih, Budi!'); assert.equal(kata[1], TETAP.gift6[0]); assert.ok(TETAP.bos.includes(kata[2])); assert.ok(!kata.includes('basi')); cfg.host = false; const n = kata.length; h.event({ type: 'follow', user: u }); h.kejadian({ j: 'bos' }); await new Promise(r => setTimeout(r, 100)); assert.equal(kata.length, n);
});
test('ingatan: siaran berturut-turut, lewat tengah malam, tersimpan, dan berkas rusak dipulihkan', () => {
  const d = tmp(), f = path.join(d, 'x', 'pemancing.json'), g = new Ingatan({ berkas: f }), u = { id: 'rina', name: 'Rina' }, v = { id: 'budi', name: 'Budi' }, t0 = new Date(2026, 11, 20, 20).getTime();
  assert.deepEqual([g.lihat(u, t0).pertama, g.lihat(u, t0 + 1000).pertama], [true, false]); g.lihat(v, t0); assert.equal(g.lihat(u, t0 + 5 * J).kali, 1);   // 01.00 masih siaran yang sama
  let p = g.lihat(u, t0 + 3 * H); assert.deepEqual([p.kali, p.beruntun, p.pertama], [2, 2, true]);   // tiga hari kemudian, tetapi siaran berikutnya
  g.lihat({ id: 'z', name: 'Z' }, t0 + 4 * H); p = g.lihat(v, t0 + 5 * H); assert.deepEqual([p.kali, p.beruntun], [2, 1]); g.tambah({ rina: { xp: 1700, ikan: { teri: 2, '../x': 1, __proto__: 1 } }, asing: { xp: 5 } }); g.simpan(); g.kotor = true; g.simpan();
  let b = new Ingatan({ berkas: f }); b.hari = g.hari; const q = [...b.orang.keys()]; assert.ok(q.length === 0 || q.includes('rina')); fs.writeFileSync(f, '{rusak'); const c = new Ingatan({ berkas: f }); assert.equal(c.orang.size, b.orang.size);
  assert.deepEqual(Object.keys(g.orang.get('rina').ikan), ['teri']); g.hapus(); assert.equal(fs.existsSync(f) || fs.existsSync(f + '.cadangan'), false); fs.rmSync(d, { recursive: true });
});
test('level dan gelar naik bertahap', () => { assert.deepEqual([0, 399, 400, 32400].map(level), [1, 1, 2, 10]); assert.deepEqual([1, 3, 10, 99].map(gelar), ['Anak Pantai', 'Pemancing', 'Juru Mudi', 'Raja Laut']); });
test('target bersama: tiap kelipatan sekali, share dobel tidak dihitung, lanjut setelah server menyala ulang', () => {
  const k = [], cfg = { targetBersama: true, targetLike: 100, targetShare: 2, targetFollow: 2 }, T = new Target(cfg, (j, n) => k.push(j + n)), e = (type, id, x) => T.event({ type, user: { id }, ...x });
  e('like', 'a', { count: 60, semua: 9000 }); assert.equal(T.status[0].n, 60); e('like', 'a', { count: 10, semua: 9050 }); e('like', 'a', { count: 10, semua: 9055 }); assert.deepEqual(k, ['like100']); e('share', 'a'); e('share', 'a'); assert.equal(k.length, 1); e('share', 'b'); e('follow', 'a'); e('follow', 'a'); assert.deepEqual(k, ['like100', 'share2']);
  T.mulai({ like: 250, share: 3 }); e('like', 'a', { count: 10 }); assert.equal(k.length, 2); e('like', 'a', { count: 45 }); assert.deepEqual(k[2], 'like300'); cfg.targetBersama = false; e('like', 'a', { count: 100 }); assert.equal(k.length, 3);
});
test('penjaga: menunggu dulu, lapor sekali, kabar saat pulih, diam di luar mode LIVE', () => {
  const cfg = { penjaga: true, modeLive: true }, S = {}, L = [], p = new Penjaga({ cfg, baca: () => S, log() {} }); p.lapor = j => L.push(j); let t = 1e12; const maju = s => { for (let i = 0; i < s; i += 3) p.cek(t += 3000); };
  maju(60); assert.equal(L.length, 0); S.tikfinity = true; maju(24); assert.equal(L.length, 0); maju(60); assert.deepEqual(L, ['TikFinity terputus']); S.tikfinity = false; maju(15); assert.deepEqual(L[1], 'Sudah normal'); cfg.modeLive = false; S.game = true; maju(90); assert.equal(L.length, 2);
});
test('saran: diam bila data kurang, menunjukkan jam dan bos teramai bila cukup', () => {
  const buat = (i, jam) => { const menit = new Map(), mulai = new Date(2026, 11, 1 + i, jam).getTime(); for (let m = 0; m < 120; m++) menit.set(m, { komen: m >= 60 ? 20 : 5, koin: 0, tonton: m < 80 ? 50 : m < 85 ? 45 - (m - 80) * 6 : 20 }); const s = { id: 'x' + i, mulai, akhir: mulai + 120 * 60000 - 1, terakhir: 0, menit, bos: new Map([['Naga', { kali: 3, detik: 120, komen: 90, kalah: 1 }], ['Hiu', { kali: 3, detik: 120, komen: 30, kalah: 1 }]]) }; return { id: s.id, status: 'selesai', n: { share: 2 }, pola: pola(s) }; };
  const L = [0, 1, 2, 3].map(i => buat(i, 19)), cfg = { targetBersama: true, targetShare: 20, sutradara: false, kekuatanBos: 1 }; assert.equal(lintas(L.slice(0, 2), cfg).saran.length, 0); const j = lintas(L, cfg).saran.map(q => q.judul).join('|');
  assert.match(j, /Jam 20\.00 sampai 21\.00 paling ramai/); assert.match(j, /Naga paling memancing komentar/); assert.match(j, /Bos terlalu kuat/); assert.match(j, /sekitar menit ke-8\d|sekitar menit ke-7\d/); assert.match(j, /Target share terlalu tinggi/);
});
test('komentar level dan koleksi dikenali sebagai perintah', () => { const o = [], p = create({ config: { tingkatGift: [1] }, emit: e => o.push(e.cmd) }); for (const c of ['level', 'Level ku', 'koleksi', 'level berapa bang', 'tarik']) p.push({ event: 'chat', data: { uniqueId: 'a', comment: c } }); assert.deepEqual(o, ['level', 'level', 'level', null, 'tarik']); });
