/* Penjaga siaran: mengirim pemberitahuan ke HP lewat ntfy (gratis, tanpa akun) bila ada yang bermasalah saat LIVE.
   Yang dikirim hanya kalimat status di bawah ini. Nama, komentar, dan gift penonton tidak pernah ikut. */
const http = require('http'), https = require('https'), crypto = require('crypto');
const topikBaru = () => 'dermaga-senja-' + crypto.randomBytes(8).toString('hex');
function kirim(server, topik, judul, pesan, penting) {
  return new Promise((ok, gagal) => {
    if (!/^[A-Za-z0-9_-]{6,64}$/.test(topik || '')) return gagal(new Error('topik belum dibuat')); let u; try { u = new URL(server); } catch (e) { return gagal(new Error('alamat ntfy salah')); }
    const b = Buffer.from(JSON.stringify({ topic: topik, title: judul, message: pesan, priority: penting ? 5 : 3, tags: [penting ? 'rotating_light' : 'white_check_mark'] }));
    const rq = (u.protocol === 'http:' ? http : https).request(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': b.length }, timeout: 10000 }, r => { r.resume(); r.statusCode < 300 ? ok() : gagal(new Error('ntfy menjawab ' + r.statusCode)); });
    rq.on('timeout', () => rq.destroy(new Error('ntfy tidak menjawab'))); rq.on('error', gagal); rq.end(b);
  });
}
/* kunci: [detik harus bermasalah terus, judul, isi, kabar baik] */
const ATURAN = {
  tikfinity: [30, 'TikFinity terputus', 'Gift dan komentar tidak masuk ke game. Buka TikFinity di PC, pastikan masih terhubung ke LIVE Anda.', 'TikFinity tersambung lagi.'],
  sunyi: [180, 'Tidak ada data dari LIVE', 'TikFinity menyala, tetapi tidak mengirim apa pun selama 3 menit. Cek apakah username LIVE masih terhubung di TikFinity.', 'Data dari LIVE masuk lagi.'],
  game: [15, 'Layar game berhenti', 'Halaman game tidak menjawab. Di LIVE Studio, muat ulang sumber Link game.', 'Layar game jalan lagi.'],
  lambat: [20, 'Game tersendat', 'Gambar di bawah 20 fps. Turunkan mutu gambar di panel, atau tutup aplikasi lain.', 'Game lancar lagi.']
};
class Penjaga {
  constructor({ cfg, baca, log, saat }) { Object.assign(this, { cfg, baca, log, saat: saat || (() => {}), k: {}, info: '' }); this.jam = setInterval(() => this.cek(), 3000); this.jam.unref(); }
  async lapor(judul, pesan, penting) { try { await kirim(this.cfg.ntfyServer, this.cfg.ntfyTopik, judul, pesan, penting); this.info = 'Terakhir terkirim: ' + judul + ', ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); } catch (e) { this.info = 'Gagal mengirim ke HP: ' + e.message; this.log(this.info); } this.saat(); return this.info; }
  cek(t = Date.now()) {
    if (!this.cfg.penjaga || !this.cfg.modeLive) { this.k = {}; return; } const sakit = this.baca(t);
    for (const n in ATURAN) { const [detik, judul, isi, baik] = ATURAN[n], o = this.k[n] = this.k[n] || { sejak: 0, lapor: 0, kirim: 0 };
      if (sakit[n]) { if (!o.sejak) o.sejak = t; if (!o.lapor && t - o.sejak >= detik * 1000 && t - o.kirim > 120000) { o.lapor = 1; o.kirim = t; this.log('Penjaga: ' + judul); this.lapor(judul, isi, true); } }
      else { o.sejak = 0; if (o.lapor) { o.sehat = o.sehat || t; if (t - o.sehat > 6000) { o.lapor = 0; o.sehat = 0; this.lapor('Sudah normal', baik, false); } } else o.sehat = 0; } }
  }
}
module.exports = { Penjaga, kirim, topikBaru };
