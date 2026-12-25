/* Mesin suara: mengunduh model Supertonic 3 dari sumber resminya (sekali), lalu mengubah kalimat menjadi berkas WAV.
   Model: https://huggingface.co/Supertone/supertonic-3 (OpenRAIL-M). Versinya dikunci supaya hasilnya selalu sama. */
const fs = require('fs'), path = require('path'), https = require('https'), http = require('http'), crypto = require('crypto'), os = require('os'), { Worker } = require('worker_threads');
const VERSI = '724fb5abbf5502583fb520898d45929e62f02c0b', SUMBER = process.env.SUMBER_SUARA || `https://huggingface.co/Supertone/supertonic-3/resolve/${VERSI}/`;
const SUARA = ['F1', 'F2', 'F3', 'F4', 'F5', 'M1', 'M2', 'M3', 'M4', 'M5'], INTI = ['onnx/tts.json', 'onnx/unicode_indexer.json', ...SUARA.map(s => `voice_styles/${s}.json`), 'onnx/duration_predictor.onnx', 'onnx/text_encoder.onnx', 'onnx/vocoder.onnx', 'onnx/vector_estimator.onnx'];
const PERKIRAAN = 404e6;

/* mengikuti pengalihan, melanjutkan unduhan yang terputus, dan mencocokkan sidik jari yang dikirim situsnya */
function ambil(url, tujuan, maju, sidik = '', lompat = 0) {
  return new Promise((ok, gagal) => {
    const tmp = tujuan + '.sebagian'; let ada = 0; try { ada = fs.statSync(tmp).size; } catch (e) {}
    const rq = (url.startsWith('http:') ? http : https).get(url, { headers: { 'User-Agent': 'dermaga-senja', ...(ada ? { Range: `bytes=${ada}-` } : {}) }, timeout: 30000 }, r => {
      const s = sidik || String(r.headers['x-linked-etag'] || (r.statusCode < 300 && r.headers.etag) || '').replace(/^W\//, '').replace(/"/g, '');
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return lompat > 5 ? gagal(new Error('terlalu banyak pengalihan')) : ambil(new URL(r.headers.location, url).href, tujuan, maju, s, lompat + 1).then(ok, gagal); }
      if (r.statusCode === 416) { r.resume(); fs.rmSync(tmp, { force: true }); return gagal(new Error('unduhan lama tidak cocok, diulang dari awal')); }
      if (r.statusCode !== 200 && r.statusCode !== 206) { r.resume(); return gagal(new Error('situs menjawab ' + r.statusCode)); }
      const lanjut = r.statusCode === 206, total = Number(r.headers['content-length'] || 0) + (lanjut ? ada : 0), w = fs.createWriteStream(tmp, { flags: lanjut ? 'a' : 'w' }); let n = lanjut ? ada : 0; maju(n);
      r.on('data', b => { n += b.length; maju(n); }); r.on('error', e => { w.destroy(); gagal(e); }); r.on('aborted', () => { w.destroy(); gagal(new Error('koneksi terputus')); }); w.on('error', gagal); r.pipe(w);
      w.on('finish', () => { if (total && n !== total) return gagal(new Error('unduhan tidak lengkap')); cocok(tmp, s, n).then(c => { if (!c) { fs.rmSync(tmp, { force: true }); return gagal(new Error('isi berkas tidak cocok dengan aslinya')); } fs.renameSync(tmp, tujuan); ok(n); }, gagal); });
    });
    rq.on('timeout', () => rq.destroy(new Error('situs tidak menjawab'))); rq.on('error', gagal);
  });
}
/* 64 huruf = SHA-256 isi berkas (semua berkas model). Berkas .json kecil cukup dipastikan utuh. */
function cocok(f, s, n) { return new Promise((ok, gagal) => { const h = /^[0-9a-f]{64}$/.test(s) ? crypto.createHash('sha256') : null; if (!h) { if (!/\.json\.sebagian$/.test(f)) return ok(true); try { JSON.parse(fs.readFileSync(f, 'utf8')); return ok(true); } catch (e) { return ok(false); } } fs.createReadStream(f).on('data', b => h.update(b)).on('error', gagal).on('end', () => ok(h.digest('hex') === s)); }); }

class Suara {
  constructor({ folder, cache, log, saat }) { Object.assign(this, { folder, cache, log, saat, st: { s: 'mati', p: 0, pesan: '' }, antre: [], jalan: null, no: 0, janji: new Map(), gagalN: 0, opsi: { suara: 'F1', langkah: 8, cepat: 1.05 } }); fs.mkdirSync(cache, { recursive: true }); }
  status(s, p = 0, pesan = '') { this.st = { s, p, pesan }; this.saat(this.st); }
  get siap() { return this.st.s === 'siap'; }
  atur(suara) { if (SUARA.includes(suara)) this.opsi.suara = suara; }
  lengkap() { return INTI.every(f => fs.existsSync(path.join(this.folder, f))); }
  async nyalakan() {
    if (this.mau) return; this.mau = true; clearTimeout(this.coba);
    try { require.resolve('onnxruntime-node'); } catch (e) { this.mau = false; return this.status('gagal', 0, 'Pustaka onnxruntime-node belum ada. Nyalakan ulang lewat MULAI-SEMUA.bat'); }
    try { if (!this.lengkap()) await this.unduh(); if (this.mau) this.mulai(); }
    catch (e) { if (!this.mau) return; this.mau = false; const tunggu = Math.min(300, 15 * 2 ** this.gagalN++); this.log('Suara host belum bisa diunduh: ' + e.message); this.status('gagal', 0, `Unduhan suara gagal (${e.message}). Dicoba lagi ${tunggu} detik lagi.`); this.coba = setTimeout(() => this.nyalakan(), tunggu * 1000); this.coba.unref(); }
  }
  matikan() { this.mau = false; clearTimeout(this.coba); this.gagalN = 0; if (this.w) { const w = this.w; this.w = null; w.terminate(); } this.antre.splice(0).forEach(j => j.gagal(new Error('mati'))); if (this.jalan) { this.jalan.gagal(new Error('mati')); this.jalan = null; } this.status('mati'); }
  async unduh() {
    this.log('Mengunduh suara host (Supertonic 3, sekitar 400 MB). Hanya sekali, game tetap jalan.'); let selesai = 0, persen = -1; this.status('mengunduh', 0);
    for (const f of INTI) {
      if (!this.mau) return; const t = path.join(this.folder, f); if (fs.existsSync(t)) { selesai += fs.statSync(t).size; continue; } fs.mkdirSync(path.dirname(t), { recursive: true });
      selesai += await ambil(SUMBER + f, t, n => { const p = Math.min(99, Math.floor((selesai + n) / PERKIRAAN * 100)); if (p !== persen) { persen = p; if (this.mau) this.status('mengunduh', p); } });
    }
    try { await ambil(SUMBER + 'LICENSE', path.join(this.folder, 'LICENSE'), () => {}); } catch (e) {}
    this.gagalN = 0; this.log('Suara host selesai diunduh.');
  }
  mulai() {
    this.status('memuat'); const w = this.w = new Worker(path.join(__dirname, 'suara-kerja.js'), { workerData: { folder: this.folder, utas: Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2))) } });
    w.on('message', m => { if (this.w !== w) return; if (m.siap) { this.log('Suara host siap.'); this.status('siap'); return this.lanjut(); } if (m.gagal) return this.rusak(/specified module|DLL|modul/i.test(m.gagal) ? 'Windows kekurangan komponen Visual C++. Pasang vc_redist.x64.exe dari https://aka.ms/vs/17/release/vc_redist.x64.exe lalu nyalakan ulang server.' : 'Model suara tidak bisa dibuka: ' + m.gagal);
      const j = this.jalan; this.jalan = null; if (j) m.galat ? j.gagal(new Error(m.galat)) : this.simpan(j, m); this.lanjut(); });
    w.on('error', e => this.w === w && this.rusak(e.message)); w.on('exit', () => this.w === w && this.rusak('mesin suara berhenti'));
  }
  rusak(pesan) { const w = this.w; this.w = null; if (w) w.terminate(); this.mau = false; this.log('Suara host bermasalah: ' + pesan); if (this.jalan) { this.jalan.gagal(new Error(pesan)); this.jalan = null; } this.antre.splice(0).forEach(j => j.gagal(new Error(pesan))); this.status('gagal', 0, pesan); if (this.gagalN++ < 3) { this.coba = setTimeout(() => this.nyalakan(), 20000); this.coba.unref(); } }
  simpan(j, m) { const f = path.join(this.cache, j.kunci + '.wav'), r = { kunci: j.kunci, detik: m.detik }; fs.writeFileSync(f, m.wav); this.janji.delete(j.kunci); j.ok(r); if (++this.no % 40 === 0) this.pangkas(); }
  pangkas(maks = 500) { const L = fs.readdirSync(this.cache).filter(f => f.endsWith('.wav')).map(f => { const p = path.join(this.cache, f); return { p, t: fs.statSync(p).mtimeMs }; }).sort((a, b) => b.t - a.t); L.slice(maks).forEach(x => fs.rmSync(x.p, { force: true })); }
  lanjut() { if (!this.siap || this.jalan || !this.antre.length) return; this.antre.sort((a, b) => b.prio - a.prio || a.urut - b.urut); const j = this.jalan = this.antre.shift(); this.w.postMessage({ teks: j.teks, no: j.urut, ...j.opsi }); }
  /* mengembalikan { kunci, detik }. Kalimat yang sama tidak dibuat dua kali. */
  buat(teks, prio = 5) {
    const o = { ...this.opsi }, kunci = crypto.createHash('sha1').update([VERSI, o.suara, o.langkah, o.cepat, teks].join('|')).digest('hex'), f = path.join(this.cache, kunci + '.wav');
    try { const s = fs.statSync(f); if (s.size > 44) { const h = Buffer.alloc(28), d = fs.openSync(f, 'r'); fs.readSync(d, h, 0, 28, 0); fs.closeSync(d); fs.utimes(f, new Date(), new Date(), () => {}); return Promise.resolve({ kunci, detik: (s.size - 44) / 2 / h.readUInt32LE(24), siap: true }); } } catch (e) {}
    const lama = this.antre.find(j => j.kunci === kunci); if (lama) { lama.prio = Math.max(lama.prio, prio); return this.janji.get(kunci); } if (this.janji.has(kunci)) return this.janji.get(kunci);
    if (!this.siap) return Promise.reject(new Error('belum siap')); const p = new Promise((ok, gagal) => this.antre.push({ teks, kunci, prio, opsi: o, urut: ++this.urut || (this.urut = 1), ok, gagal: e => { this.janji.delete(kunci); gagal(e); } })); this.janji.set(kunci, p); p.catch(() => {}); this.lanjut(); return p;
  }
}
module.exports = { Suara, SUARA };
