/* Ingatan penonton: level, gelar, koleksi ikan, dan berapa siaran berturut-turut ia datang.
   Disimpan hanya di komputer ini (data/pemancing.json). Isinya nama dan ID TikTok, angka game, dan tanggal hadir. Komentar tidak disimpan di sini. */
const fs = require('fs'), path = require('path'), { level, gelar } = require('../public/js/kemajuan.js');
const HARI = 86400000, LUPA = 180 * HARI, MAKS = 20000, JENIS = 13, BERSIH = /^[a-z0-9_-]{1,20}$/;
const kunciHari = t => { const d = new Date(t - 5 * 3600000), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };   // lewat tengah malam masih dihitung siaran yang sama

class Ingatan {
  constructor({ berkas, log }) {
    Object.assign(this, { berkas, log: log || (() => {}), orang: new Map(), hari: [], kini: '', akhir: 0, kotor: false });
    if (berkas) { for (const f of [berkas, berkas + '.cadangan']) if (this.baca(f)) break; const jam = setInterval(() => this.simpan(), 20000); jam.unref(); }
  }
  baca(f) {
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') this.log('Ingatan penonton tidak terbaca (' + path.basename(f) + '), mencoba cadangan.'); return false; }
    if (!j || !j.orang) return false; const lama = Date.now() - LUPA; for (const id in j.orang) { const o = j.orang[id]; if (o && o.t > lama) this.orang.set(id, { n: String(o.n || id), xp: +o.xp || 0, ikan: o.ikan || {}, h: o.h || '', kali: +o.kali || 1, b: +o.b || 1, t: o.t }); } this.hari = Array.isArray(j.hari) ? j.hari : []; return true;
  }
  simpan() {
    if (!this.kotor || !this.berkas) return; this.kotor = false; if (this.orang.size > MAKS) [...this.orang].sort((a, b) => a[1].t - b[1].t).slice(0, this.orang.size - MAKS).forEach(q => this.orang.delete(q[0]));
    try { fs.mkdirSync(path.dirname(this.berkas), { recursive: true }); const tmp = this.berkas + '.baru'; fs.writeFileSync(tmp, JSON.stringify({ versi: 1, hari: this.hari, orang: Object.fromEntries(this.orang) })); if (fs.existsSync(this.berkas)) fs.copyFileSync(this.berkas, this.berkas + '.cadangan'); fs.renameSync(tmp, this.berkas); } catch (e) { this.kotor = true; this.log('Ingatan penonton belum bisa disimpan: ' + e.message); }
  }
  /* dipanggil untuk setiap event penonton; mengembalikan profil untuk halaman game */
  lihat(u, t = Date.now()) {
    if (!u || !u.id || u.id === 'tamu') return null;
    if (!this.kini || t - this.akhir > 3600000) this.kini = kunciHari(t); this.akhir = t; if (this.hari[this.hari.length - 1] !== this.kini) { this.hari.push(this.kini); this.hari = this.hari.slice(-400); }
    let o = this.orang.get(u.id), pertama = false; const lalu = this.hari[this.hari.length - 2];
    if (!o) { this.orang.set(u.id, o = { n: u.name, xp: 0, ikan: {}, h: this.kini, kali: 1, b: 1, t }); pertama = true; } else if (o.h !== this.kini) { o.b = o.h === lalu ? o.b + 1 : 1; o.h = this.kini; o.kali++; pertama = true; }
    o.n = u.name; o.t = t; this.kotor = true; return this.profil(o, pertama);
  }
  profil(o, pertama) { const lv = level(o.xp); return { xp: o.xp, lv, gelar: gelar(lv), ikan: Object.keys(o.ikan), kali: o.kali, beruntun: o.b, pertama: !!pertama }; }
  /* tambahan dari halaman game: { id: { xp, ikan: { jenis: jumlah } } } */
  tambah(d) {
    if (!d || typeof d !== 'object') return; for (const id of Object.keys(d).slice(0, 400)) { const o = this.orang.get(id), q = d[id]; if (!o || !q) continue; o.xp = Math.min(1e9, o.xp + Math.max(0, Math.min(50000, Math.round(+q.xp || 0)))); for (const k of Object.keys(q.ikan || {}).slice(0, 40)) if (BERSIH.test(k) && k !== '__proto__' && (o.ikan[k] || Object.keys(o.ikan).length < 60)) o.ikan[k] = (o.ikan[k] || 0) + Math.max(0, Math.min(999, Math.round(+q.ikan[k] || 0))); this.kotor = true; }
  }
  hapus() { this.orang.clear(); this.hari = []; this.kini = ''; this.kotor = false; if (this.berkas) for (const f of [this.berkas, this.berkas + '.cadangan', this.berkas + '.baru']) fs.rmSync(f, { force: true }); this.log('Ingatan penonton dihapus.'); }
}
module.exports = { Ingatan, JENIS, kunciHari };
