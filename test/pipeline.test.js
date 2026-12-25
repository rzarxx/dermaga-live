const test = require('node:test'), assert = require('node:assert');
const P = require('../public/js/pipeline.js'), cfg = require('../public/js/defaults.js');
const mk = () => { let t = 1e6; const out = []; const p = P.create({ config: { ...cfg, giftKhusus: { 'Kapal Kecil': 4 } }, emit: e => out.push(e), now: () => t }); return { p, out, adv: ms => { t += ms; p.tick(); }, gifts: () => out.filter(e => e.type === 'gift') }; };
const g = (o) => ({ event: 'gift', data: { uniqueId: 'a', nickname: 'A', giftId: 1, giftName: 'Rose', diamondCount: 1, giftType: 1, ...o } });

test('gift beruntun dihitung sekali saat selesai', () => {
  const x = mk(); [1, 2, 3].forEach(n => x.p.push(g({ repeatCount: n, repeatEnd: false })));
  assert.equal(x.gifts().length, 0); x.p.push(g({ repeatCount: 3, repeatEnd: true }));
  assert.equal(x.gifts().length, 1); assert.equal(x.gifts()[0].total, 3);
});
test('dua beruntun berurutan dari orang sama tetap dua kali', () => {
  const x = mk(); for (const gid of ['1', '2']) { x.p.push(g({ groupId: gid, repeatCount: 1, repeatEnd: false })); x.p.push(g({ groupId: gid, repeatCount: 1, repeatEnd: true })); }
  assert.equal(x.gifts().length, 2);
  const y = mk(); for (let i = 0; i < 2; i++) { y.p.push(g({ repeatCount: 1, repeatEnd: false })); y.p.push(g({ repeatCount: 1, repeatEnd: true })); }
  assert.equal(y.gifts().length, 2);
});
test('sinyal akhir hilang: tetap dihitung, dan yang terlambat tidak dobel', () => {
  const x = mk(); x.p.push(g({ repeatCount: 5, repeatEnd: false })); x.adv(10000);
  assert.equal(x.gifts().length, 1); x.p.push(g({ repeatCount: 5, repeatEnd: true })); assert.equal(x.gifts().length, 1);
  const y = mk(); y.p.push(g({ repeatCount: 5, repeatEnd: false })); y.adv(10000); y.p.push(g({ repeatCount: 8, repeatEnd: true }));
  assert.equal(y.gifts().reduce((s, e) => s + e.count, 0), 8);
});
test('6 tingkat gift dari koin x jumlah beruntun', () => {
  const x = mk(), one = (c, name = 'G') => x.p.push(g({ giftType: 0, giftName: name, diamondCount: c, repeatCount: 1 }));
  [1, 9, 10, 99, 100, 499, 500, 999, 1000, 9999, 10000, 44999].forEach(c => one(c)); one(1, 'Kapal Kecil');
  assert.deepEqual(x.gifts().map(e => e.level), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 4]);
  const y = mk(); y.p.push(g({ diamondCount: 5, repeatCount: 20, repeatEnd: false })); y.p.push(g({ diamondCount: 5, repeatCount: 20, repeatEnd: true }));
  assert.equal(y.gifts().length, 1); assert.equal(y.gifts()[0].total, 100); assert.equal(y.gifts()[0].level, 3);
});
test('perintah komentar', () => {
  const x = mk(); for (const c of ['pancing', 'PANCING!!', 'ayo mancinggg', 'tarikkk', 'Tarik bang', 'halo', 'menarik sekali']) x.p.push({ event: 'chat', data: { uniqueId: 'b', comment: c } });
  assert.deepEqual(x.out.map(e => e.cmd), ['pancing', 'pancing', 'pancing', 'tarik', 'tarik', null, null]);
});
test('filter kata kasar', () => {
  const f = P.makeFilter('*jelek*\n+asu123');
  for (const s of ['anjing', 'ANJIIING', '4nj1ng', 'k0nt0l', 'goblok lu', 'a n j i n g', 'dasar b@ngsat!', 'kontolnya', 'super-goblok', 'jelekbanget']) assert.match(f.clean(s), /\*\*\*/, s);
  for (const s of ['asuransi jiwa', 'pak Basuki', 'bunga memekarkan diri', 'cocok sekali', 'kelas pagi', 'pancing', 'semangat', 'a b c d', 'tarik terus', 'banyak ikan', 'santai aja', 'cukup', 'assalamualaikum', 'setangkai', 'babinsa', 'masuk', 'bagus 2024']) assert.equal(f.clean(s), s, s);
  assert.equal(f.nameOk('raja_kontol'), false); assert.equal(f.nameOk('SiGoblok'), false); assert.equal(f.nameOk('Rina Laut'), true); assert.equal(f.nameOk('assyifa'), true);
});
test('tautan dan nomor telepon tidak tampil', () => { const x = mk(); x.p.push({ event: 'chat', data: { uniqueId: 'b', comment: 'cek https://spam.com wa 0812 3456 7890 ya' } }); assert.equal(x.out[0].text, 'cek wa ya'); });
test('bentuk data bersarang (data.user) dan data rusak', () => {
  const x = mk(); x.p.push({ event: 'follow', data: { user: { uniqueId: 'Zed', nickname: 'Zed', profilePictureUrl: 'https://p16.tiktokcdn.com/a.jpg' } } }); x.p.push('bukan json'); x.p.push(null); x.p.push({}); x.p.push({ event: 'chat' });
  assert.equal(x.out[0].user.id, 'zed'); assert.ok(x.out[0].user.avatar);
});
test('log: follow dobel dihitung sekali, sesi berakhir jadi laporan, rumus Excel dinetralkan', () => {
  const fs = require('fs'), os = require('os'), path = require('path'), { Catatan } = require('../catatan.js'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'dermaga-')), c = new Catatan({ folder: d });
  const p = P.create({ config: cfg, emit: e => c.event(e) }), u = (n, x) => ({ uniqueId: n, nickname: n, ...x });
  p.push({ event: 'follow', data: u('ani') }); p.push({ event: 'social', data: u('ani', { displayType: 'pm_main_follow_message' }) }); p.push({ event: 'share', data: u('ani') });
  p.push(g({ uniqueId: 'budi', nickname: '<b>Budi', repeatCount: 7, repeatEnd: true })); p.push({ event: 'like', data: u('ani', { likeCount: 15, totalLikeCount: 900 }) }); p.push({ event: 'chat', data: u('=evil', { comment: '=1+1; "hai"' }) });
  p.push({ event: 'streamEnd', data: {} }); const L = c.daftar(); assert.equal(L.length, 1); assert.equal(L[0].status, 'selesai');
  assert.deepEqual([L[0].n.follow, L[0].n.share, L[0].n.koin, L[0].n.like, L[0].n.likeTikTok, L[0].n.komen], [1, 1, 7, 15, 900, 1]);
  const csv = fs.readFileSync(path.join(d, L[0].id, 'aktivitas.csv'), 'utf8'), html = fs.readFileSync(path.join(d, L[0].id, 'laporan.html'), 'utf8'); assert.ok(!/(^|;)"?[=]/m.test(csv)); assert.ok(html.includes('&#60;b&#62;Budi') && !html.includes('<b>Budi'));
  p.push({ event: 'share', data: u('cici') }); assert.equal(c.s.id, L[0].id); c.akhiri('uji'); p.push({ event: 'share', data: u('doni') }); assert.equal(c.s, null); assert.equal(c.daftar()[0].n.share, 2);
  const c2 = new Catatan({ folder: d }); assert.equal(c2.lanjut, null); fs.rmSync(d, { recursive: true });
});
test('alamat server: adaptor VirtualBox tidak dipilih', () => {
  const { urutkan, samaran } = require('../alamat.js'), k = (address, mac) => [{ family: 'IPv4', internal: false, address, mac }];
  const L = urutkan({ 'Ethernet 3': k('192.168.56.1', '0a:00:27:00:00:0b'), 'vEthernet (WSL)': k('172.20.0.1', '00:15:5d:01:02:03'), 'Wi-Fi': k('192.168.1.20', 'a4:bb:6d:11:22:33'), Loopback: [{ family: 'IPv4', internal: true, address: '127.0.0.1' }] });
  assert.equal(L[0].ip, '192.168.1.20'); assert.deepEqual(L.map(x => x.maya), [false, true, true]); assert.equal(samaran('192.168.1.20')[0], '192-168-1-20.nip.io');
});
