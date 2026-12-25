/* Dermaga Senja: server lokal.
   TikFinity (ws://localhost:21213/) -> server ini -> halaman game (/ws) */
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const { WebSocket, WebSocketServer } = require('ws');
const defaults = require('./public/js/defaults.js'), pipeline = require('./public/js/pipeline.js');

const read = (f, d) => { try { return fs.readFileSync(path.join(__dirname, f), 'utf8'); } catch (e) { return d; } };
let userCfg = {};
try { userCfg = JSON.parse(read('config.json', '{}').replace(/^\uFEFF/, '')); }
catch (e) { console.error('! config.json tidak bisa dibaca (' + e.message + '). Memakai pengaturan bawaan.'); }
const cfg = Object.assign({}, defaults, userCfg);
/* pilihan dari panel disimpan di data/pengaturan.json dan menimpa config.json */
const DATA = process.env.DATA_DERMAGA || path.join(__dirname, 'data'), FSETEL = path.join(DATA, 'pengaturan.json');
const BOLEH = { host: 'boolean', sutradara: 'boolean', ingatan: 'boolean', targetBersama: 'boolean', penjaga: 'boolean', hostSuara: 'string', volumeHost: 'number', ntfyTopik: 'string' };
let setelan = {}; try { const j = JSON.parse(fs.readFileSync(FSETEL, 'utf8')); for (const k in BOLEH) if (typeof j[k] === BOLEH[k]) setelan[k] = j[k]; } catch (e) {} Object.assign(cfg, setelan);
const simpanSetelan = () => { try { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(FSETEL, JSON.stringify({ ...setelan, ntfyServer: cfg.ntfyServer }, null, 1)); } catch (e) { log('Pilihan panel belum bisa disimpan: ' + e.message); } };
const PORT = Number(process.env.PORT) || cfg.port;
const TIK = process.env.TIKFINITY_URL || cfg.tikfinityUrl;
/* Mode server: game digambar di komputer ini, videonya ditonton dari PC lain di jaringan yang sama */
const SERVER = process.argv.includes('--server'), HOST = SERVER ? '0.0.0.0' : '127.0.0.1';
const os = require('os'), crypto = require('crypto');
const { urutkan, samaran } = require('./alamat.js'), KARTU = urutkan(os.networkInterfaces()), IP = KARTU.map(i => i.ip);
/* kunci untuk panel dan jembatan dari PC lain; disimpan supaya tetap sama setelah dinyalakan ulang */
let KUNCI = String(cfg.kunciPanel || '').trim(); delete cfg.kunciPanel;
if (SERVER && !KUNCI) { KUNCI = read('kunci.txt', '').trim(); if (!KUNCI) { KUNCI = crypto.randomBytes(5).toString('hex'); fs.writeFileSync(path.join(__dirname, 'kunci.txt'), KUNCI + '\n'); } }
[process.stdout, process.stderr].forEach(o => o.on('error', () => {}));
const log = (...a) => console.log(new Date().toLocaleTimeString('id-ID'), ...a);

/* ---------- file statis ---------- */
const PUB = path.join(__dirname, 'public');
fs.mkdirSync(path.join(PUB, 'audio'), { recursive: true });
cfg.audio = fs.readdirSync(path.join(PUB, 'audio')).filter(f => /\.(mp3|wav|ogg|m4a)$/i.test(f) && !/^host-/i.test(f));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.txt': 'text/plain; charset=utf-8' };
/* Foto profil dilewatkan server ini supaya boleh digambar di kanvas. Hanya CDN TikTok. */
const AVATAR_HOST = /(^|\.)(tiktokcdn(-[a-z0-9]+)?\.com|tiktokcdn-[a-z]+\.com|ttwstatic\.com|ibyteimg\.com|byteoversea\.com|muscdn\.com)$/i;
const avatars = new Map();
function avatar(res, raw) {
  let u; try { u = new URL(raw); } catch (e) { res.writeHead(400).end(); return; }
  if (u.protocol !== 'https:' || !AVATAR_HOST.test(u.hostname)) { res.writeHead(403).end(); return; }
  const send = a => { res.writeHead(200, { 'Content-Type': a.type, 'Cache-Control': 'max-age=3600' }); res.end(a.buf); };
  const key = u.origin + u.pathname, hit = avatars.get(key); if (hit) return send(hit);
  const fail = () => { if (!res.headersSent) res.writeHead(502); res.end(); };
  const rq = https.get(u, { timeout: 6000 }, r => {
    const type = r.headers['content-type'] || '';
    if (r.statusCode !== 200 || !/^image\//.test(type)) { r.resume(); return fail(); }
    const parts = []; let n = 0;
    r.on('data', c => { n += c.length; if (n > 2e6) rq.destroy(); else parts.push(c); });
    r.on('end', () => { const a = { type, buf: Buffer.concat(parts) }; avatars.set(key, a); if (avatars.size > 400) avatars.delete(avatars.keys().next().value); send(a); });
  });
  rq.on('timeout', () => rq.destroy()); rq.on('error', fail);
}
/* laporan memuat nama penonton: dari PC lain harus memakai kunci */
function laporan(req, res, u) {
  let tuan = ''; try { tuan = new URL('http://' + req.headers.host).hostname.toLowerCase(); } catch (e) {}
  if (!(NAMA_HOST.has(tuan) && sendiri(req)) && !((NAMA_HOST.has(tuan) || SAMARAN.has(tuan)) && cocok(u.searchParams.get('kunci')))) return res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Buka laporan lewat panel, atau tambahkan ?kunci=... di alamatnya.');
  const [, , id, f] = u.pathname.split('/'), H = { 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'", 'Referrer-Policy': 'no-referrer' };
  if (!id) return res.writeHead(200, { ...H, 'Content-Type': MIME['.html'] }).end(halamanDaftar(u.search));
  if (!POLA.test(id) || !['laporan.html', 'aktivitas.csv'].includes(f)) return res.writeHead(404).end();
  fs.readFile(path.join(FCAT, id, f), (e, b) => { if (e) return res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Laporan tidak ditemukan'); res.writeHead(200, f === 'laporan.html' ? { ...H, 'Content-Type': MIME['.html'] } : { ...H, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="dermaga-senja_${id}.csv"` }).end(b); });
}
function halamanDaftar(cari) {
  const q = cari.replace(/[^\w?=&%.-]/g, ''), A = n => Math.round(n || 0).toLocaleString('id-ID'), L = asli.daftar(), W = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const S = lintas(L, cfg); return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laporan LIVE</title><style>.saran{margin:0 0 24px;padding:6px 18px;list-style:none;background:#fff;border-radius:12px;border-left:5px solid #257de0}.saran li{padding:10px 0;border-bottom:1px solid #eee}.saran li:last-child{border:0}.saran b{display:block}h2{font-size:19px;margin:0 0 8px}body{margin:0;background:#f6f5f8;color:#191919;font:16px/1.5 "Segoe UI",system-ui,sans-serif}main{max-width:900px;margin:auto;padding:32px 20px;overflow-x:auto}h1{margin:0 0 16px;font-size:28px}table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px}th,td{padding:12px;text-align:right;border-bottom:1px solid #eee;white-space:nowrap}th{font-size:13px;color:#666}th:first-child,td:first-child{text-align:left}a{color:#1b5fb0;font-weight:600}</style></head><body><main><h1>Laporan LIVE</h1>${S.saran.length ? `<h2>Pola dari ${S.n} LIVE terakhir</h2>${butir(S.saran)}` : L.length ? '<p>Saran dari pola beberapa LIVE muncul setelah ada 3 LIVE yang berlangsung minimal 15 menit.</p>' : ''}${L.length ? `<table><tr><th>Mulai</th><th>Koin</th><th>Gift</th><th>Like</th><th>Share</th><th>Follow</th><th>Komentar</th></tr>${L.map(r => `<tr><td><a href="/laporan/${r.id}/laporan.html${q}">${W(r.mulai)}</a>${r.status === 'berlangsung' ? ' (berjalan)' : ''}</td><td>${A(r.n.koin)}</td><td>${A(r.n.gift)}</td><td>${A(Math.max(r.n.like, r.n.likeTikTok))}</td><td>${A(r.n.share)}</td><td>${A(r.n.follow)}</td><td>${A(r.n.komen)}</td></tr>`).join('')}</table>` : '<p>Belum ada laporan. Laporan dibuat otomatis setelah LIVE pertama.</p>'}</main></body></html>`;
}
/* ukuran tampil game di LIVE Studio atau OBS, supaya panel bisa memperingatkan bila sumbernya kekecilan */
let noUkur = 0; const ukuran = (id, m) => { const [w, h] = [m.w, m.h].map(v => Math.round(Number(v))); if (w > 0 && h > 0 && w < 20000 && h < 20000) cast({ kind: 'ukuran', id: String(id), w, h }); };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/avatar') return avatar(res, u.searchParams.get('u') || '');
  if (u.pathname === '/laporan' || u.pathname.startsWith('/laporan/')) return laporan(req, res, u);
  if (u.pathname.startsWith('/suara/')) { const f = /^\/suara\/([0-9a-f]{40})\.wav$/.exec(u.pathname); return fs.readFile(path.join(FSUARA, (f ? f[1] : 'x') + '.wav'), (e, b) => { if (e || !f) return res.writeHead(404).end(); res.writeHead(200, { 'Content-Type': 'audio/wav', 'Cache-Control': 'max-age=86400' }).end(b); }); }
  let p; try { p = decodeURIComponent(u.pathname); } catch (e) { res.writeHead(400).end(); return; }
  if (p === '/') p = '/index.html'; if (p === '/panel') p = '/panel.html'; if (p === '/tonton') p = '/tonton.html';
  const file = path.join(PUB, p);
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (e, b) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Tidak ditemukan'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(b);
  });
});

/* ---------- halaman game dan panel ---------- */
const NAMA_HOST = new Set(['localhost', '127.0.0.1', ...IP, os.hostname().toLowerCase()]);
/* TikTok LIVE Studio menolak localhost, jadi game juga dibuka lewat nama domain yang menunjuk ke komputer ini.
   Halaman yang dibuka lewat domain hanya menampilkan game: kendali tetap lewat localhost atau butuh kunci. */
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(String(cfg.domainLokal).toLowerCase()) ? String(cfg.domainLokal).toLowerCase() : defaults.domainLokal;
const SAMARAN = new Set([DOMAIN, ...['127.0.0.1', ...IP].flatMap(samaran)]), tuanRumah = o => { try { return new URL(o).hostname.toLowerCase(); } catch (e) { return ''; } };
const izinOrigin = o => !o || NAMA_HOST.has(tuanRumah(o)) || SAMARAN.has(tuanRumah(o));
const sendiri = r => /^(::1|127\.|::ffff:127\.)/.test(r.socket.remoteAddress || '');
const cocok = k => { const a = Buffer.from(String(k || '')), b = Buffer.from(KUNCI); return KUNCI !== '' && a.length === b.length && crypto.timingSafeEqual(a, b); };
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024, verifyClient: i => izinOrigin(i.origin) });
wss.on('error', () => {}); let tik = 'terputus';
const cast = o => { const s = JSON.stringify(o); wss.clients.forEach(c => !c.peran && c.readyState === 1 && c.send(s)); };
const kata = read('kata-kasar.txt', '');
/* log aktivitas: event asli dan simulasi dicatat terpisah */
const { butir } = require('./laporan.js'), { lintas } = require('./pintar/saran.js'); const { Catatan, POLA } = require('./catatan.js'), FCAT = path.join(__dirname, 'catatan');
const yangTampil = () => (cfg.modeLive || asli.s ? asli : latih), siarLog = c => o => { if (o.kind === 'laporan' || c === yangTampil()) { if (o.kind === 'laporan') o = { ...o, laporan: daftarLaporan() }; const s = JSON.stringify(o); wss.clients.forEach(k => k.log && k.readyState === 1 && k.send(s)); } };
const asli = new Catatan({ folder: FCAT, cfg, log, siar: o => siarLog(asli)(o) }), latih = new Catatan({ folder: FCAT, cfg, latihan: true, log, siar: o => siarLog(latih)(o) });
const daftarLaporan = () => asli.daftar().slice(0, 5), kirimLog = c => { const k = yangTampil(); kirim(c, { kind: 'log', baris: k.akhirBaris, rekap: k.rekap(), laporan: daftarLaporan() }); };
const HANYA_LOG = { masuk: 1, selesai: 1, viewers: 1 };
/* ---------- fitur pintar: host bersuara, ingatan, target bersama, penjaga ---------- */
const { Suara, SUARA } = require('./pintar/suara.js'), { Host } = require('./pintar/host.js'), { Ingatan } = require('./pintar/ingatan.js'), { Penjaga, topikBaru } = require('./pintar/penjaga.js'), { Target } = require('./public/js/kemajuan.js');
const FSUARA = path.join(DATA, 'suara-cache'), saring = pipeline.makeFilter(kata), kePanel = o => { const t = JSON.stringify(o); wss.clients.forEach(c => c.log && c.readyState === 1 && c.send(t)); };
const suara = new Suara({ folder: process.env.MODEL_SUARA || path.join(__dirname, 'suara-model'), cache: FSUARA, log, saat: st => { cast({ kind: 'suara', st }); if (st.s === 'siap') host.siapkan(); } }); suara.atur(cfg.hostSuara);
const host = new Host({ suara, cfg, cast, bersih: saring.nameOk, audio: path.join(PUB, 'audio'), log });
/* halaman game yang jadi acuan bila terbuka lebih dari satu: yang disiarkan lebih dulu, lalu yang bukan halaman simulasi */
let acuan = null, statAkhir = 0, statKini = {}, dataAkhir = Date.now(); const nilaiHal = c => (c.siar ? 4 : 0) + (c.samar ? 2 : 0) + (c.simu ? 0 : 1);
function stat(c, st) { c.statAt = Date.now(); c.simu = !!st.sim; c.siar = !!st.siar; if (!acuan || acuan.readyState !== 1 || Date.now() - acuan.statAt > 5000 || nilaiHal(c) > nilaiHal(acuan)) acuan = c; if (acuan === c) { statAkhir = Date.now(); statKini = st; } }
const ramai = () => (statKini.laju || '') === 'ramai';
const ingat = new Ingatan({ berkas: path.join(DATA, 'pemancing.json'), log }), ingatLatih = new Ingatan({});
const target = new Target(cfg, (j, n) => capai(j, n)), targetLatih = new Target(cfg, (j, n) => { if (!cfg.modeLive) capai(j, n); });
const targetKini = () => cfg.modeLive || asli.s ? target : targetLatih, castTarget = () => cast({ kind: 'target', t: targetKini().status }); let targetAt = 0;
function capai(j, n) { log(`Target ${j} ${n} tercapai`); cast({ kind: 'capai', j, n }); }
let sesiKini = null;
function olah(ev, S) {
  const nyata = S.asli; if (nyata) dataAkhir = Date.now(); const lanjut = nyata && !asli.s && asli.lanjut; S.catat.event(ev);
  if (nyata && asli.s && asli.s !== sesiKini) { sesiKini = asli.s; target.mulai(lanjut && asli.s === lanjut ? { like: Math.max(asli.s.n.like, asli.s.n.likeTikTok), share: asli.s.n.share, follow: asli.s.n.follow } : {}); if (!(lanjut && asli.s === lanjut)) host.disapa.clear(); }
  if (S.target.event(ev) && Date.now() - targetAt > 500) { targetAt = Date.now(); castTarget(); }
  if (cfg.ingatan && ev.user && ev.type !== 'combo' && ev.type !== 'masuk') { const p = S.ingat.lihat(ev.user); if (p) ev = { ...ev, user: { ...ev.user, profil: p } }; }
  if (!HANYA_LOG[ev.type]) cast({ kind: 'event', ev }); host.event(ev, ramai());
}
const pipe = pipeline.create({ config: cfg, kataTambahan: kata, emit: ev => olah(ev, { asli: true, catat: asli, ingat, target }) });
/* Simulasi punya jalur sendiri. Saat mode LIVE semuanya ditolak di sini, termasuk gift beruntun simulasi yang belum selesai. */
cfg.modeLive = cfg.modeLive === true || process.argv.includes('--live'); if (process.send) process.send({ live: cfg.modeLive });
const pipeSim = pipeline.create({ config: cfg, kataTambahan: kata, emit: ev => { if (!cfg.modeLive) olah(ev, { catat: latih, ingat: ingatLatih, target: targetLatih }); } });
const penjaga = new Penjaga({ cfg, log, saat: () => kirimPenjaga(), baca: t => ({ tikfinity: tik !== 'tersambung', sunyi: tik === 'tersambung' && t - dataAkhir > 1000, game: t - statAkhir > 1500, lambat: t - statAkhir < 5000 && Number(statKini.f) > 0 && statKini.f < 20 }) });
const infoPintar = () => ({ suara: suara.st, daftarSuara: SUARA, orang: ingat.orang.size, target: targetKini().status }), kirimPenjaga = () => kePanel({ kind: 'penjaga', topik: cfg.ntfyTopik, server: cfg.ntfyServer, info: penjaga.info });
/* pilihan dari panel; boleh diubah saat LIVE */
function atur(k, v) {
  if (typeof v !== BOLEH[k] || k === 'ntfyTopik' || (k === 'hostSuara' && !SUARA.includes(v))) return; if (k === 'volumeHost') v = Math.max(0, Math.min(1, v || 0)); cfg[k] = setelan[k] = v;
  if (k === 'penjaga' && v && !cfg.ntfyTopik) cfg.ntfyTopik = setelan.ntfyTopik = topikBaru(); simpanSetelan();
  if (k === 'host') v ? suara.nyalakan() : suara.matikan(); if (k === 'hostSuara') { suara.atur(v); if (suara.siap) host.siapkan(); } if (k === 'penjaga') kirimPenjaga(); cast({ kind: 'atur', k, v }); if (k === 'targetBersama') castTarget();
}
setInterval(() => { pipe.tick(); pipeSim.tick(); }, 1000); setInterval(() => { if (asli.s || latih.s) castTarget(); }, 5000);
function setLive(on) { if (on === cfg.modeLive) return; cfg.modeLive = on; log(on ? 'Mode LIVE menyala: semua tombol simulasi terkunci, game mulai dari awal' : 'Mode LIVE mati: tombol simulasi terbuka'); if (on) { if (latih.s) latih.akhiri('mode LIVE dinyalakan'); asli.tolakSampai = 0; } else asli.akhiri('diakhiri dari panel'); if (process.send) process.send({ live: on }); host.disapa.clear(); host.antre = []; dataAkhir = Date.now(); if (on) { targetLatih.mulai(); ingatLatih.orang.clear(); } else { ingat.simpan(); target.mulai(); } cast({ kind: 'live', on }); castTarget(); wss.clients.forEach(c => c.log && kirimLog(c)); }

/* ---------- siaran video ke PC (WebRTC, langsung antar komputer; server hanya mempertemukan) ---------- */
let pancar = null, nomor = 0; const penonton = new Map();
const kirim = (c, o) => c && c.readyState === 1 && c.send(JSON.stringify(o));
function siaran(c, req) {
  if (c.peran === 'pancar') {
    pancar = c; for (const id of penonton.keys()) kirim(c, { kind: 'baru', id });
    c.on('message', r => { let m; try { m = JSON.parse(r); } catch (e) { return; } if (m && m.kind === 'sinyal') kirim(penonton.get(m.ke), { kind: 'sinyal', data: m.data }); });
    c.on('close', () => { if (pancar === c) { pancar = null; penonton.forEach(p => kirim(p, { kind: 'tunggu' })); } });
  } else {
    if (penonton.size >= 4) return c.close(1013, 'penuh');
    const id = ++nomor, ip = (req.socket.remoteAddress || '').replace(/^::ffff:/, '').replace('::1', '127.0.0.1'); penonton.set(id, c); log('Penayang video tersambung dari ' + ip); kirim(pancar, { kind: 'baru', id }); if (!pancar) kirim(c, { kind: 'tunggu' });
    // browser menyamarkan alamat lokal sebagai xxxx.local; diganti alamat asli supaya tidak tertahan firewall
    c.on('message', r => { let m; try { m = JSON.parse(String(r).replace(/[0-9a-f-]{36}\.local/g, ip)); } catch (e) { return; } if (!m) return; if (m.kind === 'sinyal') kirim(pancar, { kind: 'sinyal', dari: id, data: m.data }); else if (m.kind === 'ulang') kirim(pancar, { kind: 'baru', id }); else if (m.kind === 'ukuran') ukuran('v' + id, m); });
    c.on('close', () => { penonton.delete(id); kirim(pancar, { kind: 'pergi', id }); });
  }
}
/* jembatan: TikFinity di PC lain meneruskan event ke sini */
let jembatan = null, tikSini = 'terputus', tikSana = 'terputus';
function dariJembatan(c) {
  if (jembatan) jembatan.close(); jembatan = c; log('Jembatan TikFinity dari PC tersambung');
  c.on('message', r => { let m; try { m = JSON.parse(r); } catch (e) { return; } if (!m) return; if (m.kind === 'tik') { try { pipe.push(m.data); } catch (e) { log('Event dilewati:', e.message); } } else if (m.kind === 'status') { tikSana = m.on ? 'tersambung' : 'terputus'; set(); } });
  c.on('close', () => { if (jembatan === c) { jembatan = null; tikSana = 'terputus'; set(); log('Jembatan TikFinity terputus'); } });
}

wss.on('connection', (c, req) => {
  const q = new URL(req.url, 'http://x').searchParams, izin = (sendiri(req) && !SAMARAN.has(tuanRumah(req.headers.origin))) || cocok(q.get('kunci')); c.on('error', () => {}); c.hidup = true; c.on('pong', () => { c.hidup = true; }); c.samar = SAMARAN.has(tuanRumah(req.headers.origin));
  c.peran = { pancar: 'pancar', tonton: 'tonton', jembatan: 'jembatan' }[q.get('peran')];
  if (c.peran === 'pancar') return sendiri(req) ? siaran(c, req) : c.close(1008); if (c.peran === 'tonton') return siaran(c, req); if (c.peran === 'jembatan') return izin ? dariJembatan(c) : c.close(1008, 'kunci salah');
  c.send(JSON.stringify({ kind: 'hello', config: { ...cfg, ntfyTopik: undefined }, tikfinity: tik, izin, alamat: izin ? alamat : undefined, pintar: infoPintar() }));
  c.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return; if (!izin && !(sendiri(req) && ['stat', 'hasil', 'ukuran', 'kejadian', 'tangkapan'].includes(m.kind))) return;   // tanpa kunci hanya boleh melihat
    if (m.kind === 'live') setLive(m.on === true);
    else if (m.kind === 'atur') atur(m.k, m.v);
    else if (m.kind === 'pintar') {
      if (m.apa === 'tes hp') penjaga.lapor('Tes dari Dermaga Senja', 'Pemberitahuan ke HP sudah berfungsi.', false);
      else if (m.apa === 'hapus ingatan') { ingat.hapus(); ingatLatih.hapus(); cast({ kind: 'lupa' }); cast({ kind: 'orang', n: 0 }); }
      else if (m.apa === 'ulang suara') { suara.gagalN = 0; if (cfg.host) suara.nyalakan(); }
      else if (!cfg.modeLive && m.apa === 'coba suara') host.ucap(['Halo, saya Bu Senja. Selamat datang di dermaga!'], 9, 15);
      else if (!cfg.modeLive && m.apa === 'kembali') { const t = Date.now(), id = 'sim_pelanggan_setia'; ingatLatih.lihat({ id: 'sim_x', name: 'x' }); ingatLatih.hari = ['a', 'b', ingatLatih.kini]; ingatLatih.orang.set(id, { n: 'Rina Setia', xp: 19700, ikan: { teri: 9, selar: 4, kakap: 2, cumi: 1, tuna: 1 }, h: 'b', kali: 6, b: 2, t }); host.disapa.delete(id); pipeSim.push({ event: 'chat', data: { uniqueId: id, nickname: 'Rina Setia', comment: 'pancing' } }); }
    }
    else if (m.kind === 'kejadian') { if (c === acuan && m.d && sendiri(req)) { host.kejadian(m.d); const st = { bos: 'datang', bosakhir: m.d.kalah ? 'kalah' : 'kabur' }[m.d.j]; if (st) (cfg.modeLive || asli.s ? asli : latih).bos(m.d.bos, st); } }
    else if (m.kind === 'tangkapan') { if (c === acuan && sendiri(req) && cfg.ingatan) (cfg.modeLive || asli.s ? ingat : ingatLatih).tambah(m.d); }
    else if (m.kind === 'sim') { if (!cfg.modeLive) pipeSim.push(m.raw); }
    else if (m.kind === 'cmd') {
      if (cfg.modeLive && m.cmd !== 'volume' && m.cmd !== 'mutu') return;   // saat LIVE hanya volume dan mutu gambar yang boleh diubah
      if (m.cmd === 'mutu') cfg.mutu = String(m.val);
      if (m.cmd === 'volume' && m.val) { const k = { musik: 'volumeMusik', efek: 'volumeEfek', suasana: 'volumeSuasana', host: 'volumeHost' }[m.val.k]; if (k) cfg[k] = Math.max(0, Math.min(1, +m.val.v || 0)); }
      cast({ kind: 'cmd', cmd: String(m.cmd), val: m.val });
    }
    else if (m.kind === 'log') { c.log = true; kirimLog(c); kirimPenjaga(); kirim(c, { kind: 'orang', n: ingat.orang.size }); }
    else if (m.kind === 'laporan latihan') { if (!cfg.modeLive) latih.akhiri('dibuat dari panel'); }
    else if (m.kind === 'hasil') { if (sendiri(req)) (cfg.modeLive || asli.s ? asli : latih).hasil(m.hasil); }
    else if (m.kind === 'ukuran') ukuran(c.no = c.no || 'g' + (++noUkur), m);
    else if (m.kind === 'stat') { if (sendiri(req) && m.stat) stat(c, m.stat); cast({ kind: 'stat', stat: m.stat }); }
  });
  c.on('error', () => {});
});

/* ---------- TikFinity, sambung ulang otomatis ---------- */
let wait = 1000, told = false;
function connect() {
  let ws, closed = false;
  try { ws = new WebSocket(TIK); } catch (e) { return retry(); }
  // sambungan yang diam-diam putus terdeteksi lewat ping
  let hidup = Date.now(); const jantung = setInterval(() => { if (Date.now() - hidup > 45000) return ws.terminate(); if (ws.readyState === 1) ws.ping(); }, 15000); ws.on('pong', () => { hidup = Date.now(); });
  ws.on('open', () => { hidup = Date.now(); wait = 1000; told = false; set('tersambung'); log('Tersambung ke TikFinity'); });
  ws.on('message', d => { hidup = Date.now(); try { pipe.push(d.toString()); } catch (e) { log('Event dilewati:', e.message); } });
  ws.on('error', () => {});
  ws.on('close', () => { clearInterval(jantung); if (!closed) { closed = true; retry(); } });
  function retry() {
    set('terputus');
    if (!told) { told = true; log('TikFinity belum terhubung. Mencoba lagi otomatis (buka aplikasi TikFinity Desktop).'); }
    setTimeout(connect, wait); wait = Math.min(wait * 1.6, 10000);
  }
}
setInterval(() => wss.clients.forEach(c => { if (!c.hidup) return c.terminate(); c.hidup = false; c.ping(); }), 15000);
function set(s0) { if (s0) tikSini = s0; const s = tikSini === 'tersambung' || tikSana === 'tersambung' ? 'tersambung' : 'terputus'; if (s !== tik) { tik = s; cast({ kind: 'status', tikfinity: s }); } }

server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} sedang dipakai. Tutup jendela server lama, atau ubah "port" di config.json.` : e.message);
  process.exit(3);
});
/* alamat siap tempel; ditampilkan di jendela server dan di panel */
const alamat = SERVER ? { studio: `http://${IP[0] ? samaran(IP[0])[0] : 'IP-SERVER'}:${PORT}/tonton`, obs: `http://${IP[0] || 'IP-SERVER'}:${PORT}/tonton` } : { studio: `http://${samaran('127.0.0.1')[0]}:${PORT}/`, obs: `http://localhost:${PORT}/` };
server.listen(PORT, HOST, () => {
  console.log(`\n  DERMAGA SENJA siap berlayar${cfg.modeLive ? '   [ MODE LIVE: simulasi terkunci ]' : '   [ mode latihan ]'}\n
${SERVER ? '' : `  Untuk TikTok LIVE Studio     : ${alamat.studio}
  Untuk OBS                    : ${alamat.obs}
  LIVE Studio menolak alamatnya? Jalankan siapkan-live-studio.bat
`}  Game + tombol simulasi       : http://localhost:${PORT}/?sim=1
  Panel kendali saja           : http://localhost:${PORT}/panel\n`);
  if (SERVER) {
    const a = IP[0] || 'IP-SERVER'; console.log(`  MODE SERVER. Buka dari PC (jaringan yang sama):
  Video untuk TikTok LIVE Studio: ${alamat.studio}
  Video untuk OBS atau browser  : ${alamat.obs}
  LIVE Studio menolak alamatnya? Jalankan siapkan-live-studio.bat di PC, isi ${a}
  Panel kendali                 : http://${a}:${PORT}/panel?kunci=${KUNCI}
  Kunci jembatan TikFinity      : ${KUNCI}${IP.length > 1 ? '\n  Alamat lain server ini        : ' + KARTU.slice(1).map(k => k.ip + (k.maya ? ' (adaptor virtual, jangan dipakai)' : '')).join(', ') : ''}\n`);
    if (!KARTU.length || KARTU[0].maya) log('Peringatan: komputer ini tampaknya tidak terhubung ke jaringan. Sambungkan kabel LAN atau Wi-Fi, lalu nyalakan ulang server.');
    require('./siaran.js').mulai({ port: PORT, cfg, log, folder: __dirname });
  }
  connect(); if (cfg.host) suara.nyalakan();
});
process.on('exit', () => { ingat.simpan(); asli.akhiri('server dimatikan', true); if (latih.s) latih.akhiri('server dimatikan'); });
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(s => process.on(s, () => process.exit()));
