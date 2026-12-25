/* Log aktivitas LIVE dan laporannya.
   Setiap event asli dari TikFinity ditulis ke catatan/<tanggal_jam>/. Laporan (laporan.html, aktivitas.csv) diperbarui tiap menit
   dan diselesaikan saat LIVE berakhir, jadi catatan tidak hilang walau server mati mendadak. */
const fs = require('fs'), path = require('path'), buatLaporan = require('./laporan.js'), { pola, lintas, sesi } = require('./pintar/saran.js');
const MENIT = 60000, DIAM = 20 * MENIT, SAMBUNG = 10 * MENIT, POLA = /^(latihan|\d{4}-\d\d-\d\d_\d{4}(-\d+)?)$/;
const dua = n => String(n).padStart(2, '0'), hari = d => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`, jam = d => `${dua(d.getHours())}:${dua(d.getMinutes())}:${dua(d.getSeconds())}`;
const NAMA = { gift: 'Gift', like: 'Like', share: 'Share', follow: 'Follow', komen: 'Komentar', masuk: 'Masuk', tonton: 'Penonton', ronde: 'Hasil ronde', bos: 'Bos' };
/* tanda ' mencegah nama penonton yang diawali = + - @ dijalankan Excel sebagai rumus */
const sel = v => { let s = String(v === undefined || v === null ? '' : v).replace(/[\r\n]+/g, ' '); if (typeof v === 'string' && /^\s*[=+\-@\t]/.test(s)) s = "'" + s; return /[;"]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const KEPALA = '\ufeff' + ['Tanggal', 'Jam', 'Jenis', 'Username', 'Nama', 'Gift', 'Jumlah', 'Koin', 'Isi'].join(';') + '\r\n';
function baris(r) { const d = new Date(r.t); return [hari(d), jam(d), NAMA[r.j], r.id || '', r.nama || '', r.gift || '', r.n || '', r.koin || '', r.j === 'ronde' ? `Ronde ${r.ronde}: ` + (r.juara.map((q, i) => `${i + 1}. ${q.nama} (${q.poin})`).join(', ') || 'tanpa juara') : r.isi || ''].map(sel).join(';') + '\r\n'; }

const kosong = (id, t) => ({ id, mulai: t, terakhir: t, akhir: 0, alasan: '', n: { gift: 0, koin: 0, like: 0, likeTikTok: 0, share: 0, follow: 0, komen: 0, masuk: 0, tonton: 0, puncak: 0 }, orang: new Map(), jenis: new Map(), menit: new Map(), besar: [], ronde: [], bos: new Map(), lawan: null });
/* satu catatan ditambahkan ke rekap; dipakai saat LIVE berjalan maupun saat membaca ulang catatan lama */
function terap(s, r) {
  s.terakhir = Math.max(s.terakhir, r.t); const m = Math.floor((r.t - s.mulai) / MENIT); let k = s.menit.get(m); if (!k) s.menit.set(m, k = { koin: 0, like: 0, komen: 0, tonton: 0 }); const n = s.n;
  if (r.j === 'tonton') { n.tonton = r.n; n.puncak = Math.max(n.puncak, r.n); k.tonton = Math.max(k.tonton, r.n); return; }
  if (r.j === 'ronde') { s.ronde.push(r); return; }
  if (r.j === 'bos') { const l = s.lawan; if (r.st === 'datang') s.lawan = { nama: r.nama, t: r.t, komen: 0 }; else if (l) { const b = s.bos.get(l.nama) || { kali: 0, detik: 0, komen: 0, kalah: 0 }; b.kali++; b.detik += (r.t - l.t) / 1000; b.komen += l.komen; if (r.st === 'kalah') b.kalah++; s.bos.set(l.nama, b); s.lawan = null; } return; }
  let o = s.orang.get(r.id); if (!o) s.orang.set(r.id, o = { id: r.id, nama: r.nama, koin: 0, gift: 0, like: 0, share: 0, follow: 0, komen: 0 }); o.nama = r.nama;
  if (r.j === 'gift') { n.gift += r.n; n.koin += r.koin; o.gift += r.n; o.koin += r.koin; k.koin += r.koin; const g = s.jenis.get(r.gift) || { nama: r.gift, n: 0, koin: 0 }; g.n += r.n; g.koin += r.koin; s.jenis.set(r.gift, g); s.besar.push(r); s.besar.sort((a, b) => b.koin - a.koin); s.besar.length = Math.min(s.besar.length, 10); }
  else if (r.j === 'like') { n.like += r.n; o.like += r.n; k.like += r.n; n.likeTikTok = Math.max(n.likeTikTok, r.semua || 0); }
  else if (r.j === 'share') { n.share++; o.share++; }
  else if (r.j === 'follow') { if (!o.follow) { n.follow++; o.follow = r.t; } }
  else if (r.j === 'komen') { const l = s.lawan; if (l && r.t - l.t < 180000) l.komen++; n.komen++; o.komen++; k.komen++; }
  else if (r.j === 'masuk') n.masuk++;
}

class Catatan {
  constructor({ folder, latihan, log, siar, cfg }) {
    Object.assign(this, { folder, cfg: cfg || {}, latihan: !!latihan, log: log || (() => {}), siar: siar || (() => {}), s: null, akhirBaris: [], baru: [], tulis: '', tulisCsv: '', tolakSampai: 0, tadi: new Map(), sejak: 0, lanjut: null });
    if (!latihan) try { this.periksaLama(); } catch (e) { this.log('Catatan lama tidak terbaca: ' + e.message); }
    this.jamnya = [setInterval(() => this.simpan(), 1000), setInterval(() => this.detak(), MENIT)]; this.jamnya.forEach(t => t.unref());
  }
  letak(id, f) { return path.join(this.folder, id, f || ''); }
  daftar() { let a = []; try { a = fs.readdirSync(this.folder).filter(f => POLA.test(f) && f !== 'latihan'); } catch (e) {} return a.sort().reverse().map(id => { try { return JSON.parse(fs.readFileSync(this.letak(id, 'ringkasan.json'), 'utf8')); } catch (e) { return null; } }).filter(Boolean); }
  /* saat server dinyalakan: sesi yang baru saja terputus boleh dilanjutkan, yang lama diselesaikan laporannya */
  periksaLama() {
    for (const r of this.daftar().slice(0, 5)) {
      const baru = Date.now() - r.terakhir < SAMBUNG; if (r.status === 'selesai' && !(r.lembut && baru)) continue; const s = this.muat(r.id); if (!s) continue;
      if (baru && !this.lanjut) this.lanjut = s; else { s.akhir = s.terakhir; s.alasan = 'server mati sebelum LIVE diakhiri'; this.laporan(s, 'selesai'); this.log('Laporan LIVE sebelumnya diselesaikan: ' + this.letak(r.id, 'laporan.html')); }
    }
  }
  muat(id) { let s = null; for (const l of fs.readFileSync(this.letak(id, 'aktivitas.jsonl'), 'utf8').split('\n')) { let r; try { r = JSON.parse(l); } catch (e) { continue; } if (!s) s = kosong(id, r.t); terap(s, r); } return s; }
  buka(t) {
    if (this.lanjut && t - this.lanjut.terakhir < SAMBUNG) { this.s = this.lanjut; this.s.akhir = 0; this.s.alasan = ''; this.lanjut = null; this.log('Mencatat aktivitas, melanjutkan ' + this.s.id); return; }
    this.lanjut = null; let id = 'latihan'; if (!this.latihan) { const d = new Date(t), a = `${hari(d)}_${dua(d.getHours())}${dua(d.getMinutes())}`; id = a; for (let i = 2; fs.existsSync(this.letak(id)); i++) id = a + '-' + i; }
    if (this.latihan) fs.rmSync(this.letak('latihan'), { recursive: true, force: true }); fs.mkdirSync(this.letak(id), { recursive: true }); fs.writeFileSync(this.letak(id, 'aktivitas.csv'), KEPALA); fs.writeFileSync(this.letak(id, 'aktivitas.jsonl'), '');
    this.s = kosong(id, t); this.akhirBaris = []; this.sejak = 0; if (!this.latihan) this.log('Mencatat aktivitas LIVE ke folder catatan/' + id);
  }
  catat(r) {
    const t = r.t = r.t || Date.now(); if (!this.s) { if (t < this.tolakSampai || r.j === 'ronde' || r.j === 'tonton' || r.j === 'bos') return; this.buka(t); }
    terap(this.s, r); this.tulis += JSON.stringify(r) + '\n'; this.tulisCsv += baris(r); if (r.j !== 'tonton' && r.j !== 'masuk' && r.j !== 'bos') { this.akhirBaris.push(r); if (this.akhirBaris.length > 120) this.akhirBaris.shift(); this.baru.push(r); }
  }
  /* menerima event yang sudah dirapikan pipeline.js */
  event(e) {
    const t = Date.now(), u = e.user || {}, o = { t, id: u.id, nama: u.name };
    if (e.type === 'selesai') return this.akhiri('LIVE berakhir di TikTok', true);
    if (e.type === 'viewers') { if (t - this.sejak < 10000 || !this.s) return; this.sejak = t; return this.catat({ t, j: 'tonton', n: e.count }); }
    // TikTok kadang mengirim follow dan share dua kali untuk satu kejadian
    if (e.type === 'follow' || e.type === 'share' || e.type === 'masuk') { const k = e.type + u.id, l = this.tadi.get(k); this.tadi.set(k, t); if (this.tadi.size > 3000) this.tadi.delete(this.tadi.keys().next().value); if (l && t - l < 3000) return; return this.catat({ ...o, j: e.type }); }
    if (e.type === 'gift') this.catat({ ...o, j: 'gift', gift: e.gift, n: e.count, koin: e.total });
    else if (e.type === 'like') this.catat({ ...o, j: 'like', n: e.count, ...(e.semua ? { semua: e.semua } : {}) });
    else if (e.type === 'chat') this.catat({ ...o, j: 'komen', isi: e.isi || e.text || '' });
  }
  /* hasil ronde dari halaman game; halaman yang terbuka dobel tidak dihitung dua kali */
  hasil(h) {
    if (!this.s || !h || typeof h !== 'object') return; const T = (v, n) => String(v || '').slice(0, n), N = v => Math.max(0, Math.round(Number(v) || 0)), ronde = N(h.ronde), t = Date.now(), l = this.s.ronde[this.s.ronde.length - 1];
    if (l && l.ronde === ronde && t - l.t < 120000) return;
    this.catat({ t, j: 'ronde', ronde, juara: (Array.isArray(h.juara) ? h.juara : []).slice(0, 3).map(q => ({ nama: T(q && q.nama, 24), poin: N(q && q.poin) })), bos: (Array.isArray(h.bos) ? h.bos : []).slice(0, 6).map(q => ({ nama: T(q && q.nama, 24), kalah: !!(q && q.kalah) })) });
  }
  /* bos datang, kalah, atau kabur; dipakai menghitung bos mana yang paling ramai dikomentari */
  bos(nama, st) { if (this.s && ['datang', 'kalah', 'kabur'].includes(st)) this.catat({ t: Date.now(), j: 'bos', nama: String(nama || '').slice(0, 24), st }); }
  rekap() { const n = this.s ? this.s.n : kosong('', 0).n; return { latihan: this.latihan, jalan: !!this.s, mulai: this.s ? this.s.mulai : 0, n, orang: this.s ? this.s.orang.size : 0 }; }
  simpan() {
    if (this.s && this.tulis) { const a = this.tulis, b = this.tulisCsv; this.tulis = this.tulisCsv = ''; try { fs.appendFileSync(this.letak(this.s.id, 'aktivitas.jsonl'), a); fs.appendFileSync(this.letak(this.s.id, 'aktivitas.csv'), b); this.galat = 0; } catch (e) { this.tulis = a + this.tulis; this.tulisCsv = b + this.tulisCsv; if (!this.galat) this.log('Catatan belum bisa ditulis (' + e.message + '). Tutup aktivitas.csv bila sedang dibuka di Excel. Dicoba lagi otomatis.'); this.galat = 1; } }
    if (this.s && !this.s.ada) { this.s.ada = 1; this.laporan(this.s, 'berlangsung'); }
    if (this.baru.length) { this.siar({ kind: 'log+', baris: this.baru.splice(0).slice(-120), rekap: this.rekap() }); }
  }
  detak() { if (!this.s) return; if (Date.now() - this.s.terakhir > DIAM) return this.akhiri('tidak ada aktivitas 20 menit', true); this.laporan(this.s, 'berlangsung'); }
  laporan(s, status, lembut) {
    const r = { id: s.id, mulai: s.mulai, terakhir: s.terakhir, akhir: s.akhir || s.terakhir, status, lembut: !!lembut, alasan: s.alasan, n: s.n, orang: s.orang.size, pola: pola(s) };
    const lalu = this.latihan ? [] : this.daftar().filter(q => q.id !== s.id), L = lintas(status === 'selesai' ? [r, ...lalu] : lalu, this.cfg), saran = { sesi: sesi(s, r.pola, lalu), lintas: L.saran, n: L.n };
    try { fs.writeFileSync(this.letak(s.id, 'laporan.html'), buatLaporan(s, { status, latihan: s.id === 'latihan', saran })); fs.writeFileSync(this.letak(s.id, 'ringkasan.json'), JSON.stringify(r)); } catch (e) { this.log('Laporan belum bisa ditulis: ' + e.message); }
    return r;
  }
  /* lembut = berakhir sendiri; bila event datang lagi dalam 10 menit, sesi yang sama dilanjutkan */
  akhiri(alasan, lembut) {
    if (!this.s) { if (!lembut) { this.lanjut = null; this.tolakSampai = Date.now() + SAMBUNG; } return null; }
    this.simpan(); const s = this.s; s.akhir = lembut ? s.terakhir : Date.now(); s.alasan = alasan; const r = this.laporan(s, 'selesai', lembut); this.s = null; if (lembut) this.lanjut = s; else if (!this.latihan) this.tolakSampai = Date.now() + SAMBUNG;
    this.log(`Laporan ${this.latihan ? 'latihan' : 'LIVE'} selesai (${alasan}): ` + this.letak(s.id, 'laporan.html')); this.siar({ kind: 'laporan', baru: r }); return r;
  }
}
module.exports = { Catatan, POLA };
