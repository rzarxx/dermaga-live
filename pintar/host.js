/* Bu Senja, host dermaga: memutuskan apa yang diucapkan, kapan, dan mana yang didahulukan.
   Kalimat tetap dan nama penonton dibuat lebih dulu supaya langsung terdengar saat dibutuhkan. */
const fs = require('fs'), path = require('path');
/* berkas public/audio/host-<kunci>.mp3 atau .wav menggantikan kalimat tetap dengan rekaman sendiri */
const TETAP = {
  salam: ['Selamat datang di Dermaga Senja! Ketik pancing untuk ikut mancing.'],
  mulai: ['Ronde baru dimulai! Ayo ketik pancing.', 'Laut sudah tenang lagi. Yuk, ketik pancing!', 'Kail siap, umpan siap. Ketik pancing, ya!'],
  ajak: ['Yang baru datang, ketik pancing, ya. Gratis kok!', 'Coba tap layarnya terus, nanti turun hujan ikan!', 'Siapa yang mau dapat ikan legendaris? Ketik pancing!', 'Follow dulu, yuk. Nanti dapat topi kapten.', 'Bagikan siaran ini, nanti poinnya jadi dua kali lipat!'],
  bos: ['Awas, ada yang besar di bawah dermaga! Ketik tarik bareng-bareng!', 'Bos muncul! Semuanya, ketik tarik!'],
  marah: ['Dia mengamuk! Jangan berhenti, ketik tarik terus!', 'Tahan! Sedikit lagi dia tumbang!'],
  menang: ['Berhasil! Bosnya kalah! Hebat sekali kalian!', 'Kita menang! Peti hartanya terbuka!'],
  kabur: ['Yah, dia kabur. Kita balas di ronde depan!', 'Hampir saja! Lain kali pasti kena.'],
  juara: ['Waktunya naik podium!', 'Ini dia para juara kita!'],
  hujan: ['Hujan ikan! Ayo, semuanya kebagian!', 'Lihat ke atas! Ikannya turun!'],
  emas: ['Ada kawanan ikan emas lewat! Yang ketik pancing sekarang dapat kail emas!'],
  dobel: ['Air pasang! Semua poin dikali dua selama tiga puluh detik!'],
  kunang: ['Target like tercapai! Malam kunang-kunang dimulai!'],
  bosemas: ['Target share tercapai! Hati-hati, bos emas datang!'],
  kailsemua: ['Target follow tercapai! Kail emas untuk semuanya!'],
  gift3: ['Jaring untuk semuanya!'], gift4: ['Kapal megah datang!'], gift5: ['Paus bintang! Semua poin kita dikali dua!'], gift6: ['Ya ampun, naga laut bangkit! Luar biasa!']
};
const NAMA = { terima: ['Terima kasih, {n}!'], sapa: ['Halo, {n}! Selamat datang.', 'Hai, {n}! Yuk, mancing.'], kembali: ['{n} kembali lagi! Sudah {k} siaran berturut-turut.'], follow: ['{n} jadi awak kapal baru!'], share: ['Makasih sudah membagikan, {n}!'], menangnama: ['{n} paling gigih melawan bos!'], juaranama: ['Juara satu, {n}! Selamat!'], gelar: ['{n} sekarang bergelar {g}!'] };

const S = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
function terbilang(n) { n = Math.floor(Math.abs(n)); if (n === 0) return 'nol'; const f = n => n < 12 ? S[n] : n < 20 ? S[n - 10] + ' belas' : n < 100 ? S[Math.floor(n / 10)] + ' puluh ' + f(n % 10) : n < 200 ? 'seratus ' + f(n - 100) : n < 1000 ? S[Math.floor(n / 100)] + ' ratus ' + f(n % 100) : n < 2000 ? 'seribu ' + f(n - 1000) : n < 1e6 ? f(Math.floor(n / 1000)) + ' ribu ' + f(n % 1000) : f(Math.floor(n / 1e6)) + ' juta ' + f(n % 1e6); return f(n).replace(/\s+/g, ' ').trim(); }

/* nama penonton menjadi bentuk yang bisa diucapkan: "xX_r4ka99" -> "Raka". Kosong bila tidak bisa dibaca. */
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };
function namaUcap(nama, bersih = () => true) {
  let s = String(nama || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[^A-Za-z0-9 ]+/g, ' ').trim();
  const kata = s.split(/\s+/).map(k => /^\d+$/.test(k) ? '' : k.replace(/^\d{2,}|^[1-9]|\d+$/g, '').replace(/[013457]/g, c => LEET[c]).replace(/\d/g, '')).filter(k => k && !/^(x+|official|real|id|tt|user|pengguna|akun)$/i.test(k)).map(k => k.replace(/(.)\1{2,}/gi, '$1')).slice(0, 2);
  s = kata.map(k => k[0].toUpperCase() + k.slice(1).toLowerCase()).join(' ').slice(0, 20).trim(); if (s.replace(/ /g, '').length < 2 || !/[aeiouy]/i.test(s) || /[bcdfghjklmnpqrstvwxz]{5}/i.test(s) || !bersih(s) || !bersih(s.replace(/ /g, ''))) return ''; return s;
}

class Host {
  constructor({ suara, cfg, cast, bersih, audio, log }) { Object.assign(this, { suara, cfg, cast, bersih: bersih || (() => true), audio, log, antre: [], sibuk: false, terakhir: 0, putar: {}, disapa: new Set(), batas: {}, sumber: 'asli' }); setInterval(() => this.lanjut(), 400).unref(); }
  get hidup() { return this.cfg.host && this.suara.siap; }
  rekaman(k) { for (const e of ['mp3', 'wav', 'ogg', 'm4a']) { const f = path.join(this.audio, `host-${k}.${e}`); try { const n = fs.statSync(f).size; return { url: `/audio/host-${k}.${e}`, detik: Math.max(1.5, Math.min(12, e === 'wav' ? (n - 44) / 88200 : n / 16000)) }; } catch (x) {} } return null; }
  pilih(k, L) { const i = this.putar[k] = ((this.putar[k] === undefined ? Math.floor(Math.random() * L.length) : this.putar[k]) + 1) % L.length; return L[i]; }
  jeda(k, detik) { const t = Date.now(); if (t - (this.batas[k] || 0) < detik * 1000) return false; this.batas[k] = t; return true; }
  /* disiapkan begitu mesin suara menyala */
  siapkan() { for (const k in TETAP) if (!this.rekaman(k)) TETAP[k].forEach(t => this.suara.buat(t, 1).catch(() => {})); }
  isi(k, d) { let t = this.pilih(k, NAMA[k]); for (const q in d) t = t.replace('{' + q + '}', d[q]); return t; }
  /* prio: 1 obrolan ringan, 3 biasa, 6 penting, 9 gift besar. umur: detik, lewat dari itu kalimatnya basi dan dibuang */
  ucap(bagian, prio, umur) { if (!this.hidup) return; this.antre.push({ bagian: bagian.filter(Boolean), prio, basi: Date.now() + umur * 1000 }); if (this.antre.length > 12) { this.antre.sort((a, b) => b.prio - a.prio); this.antre.length = 12; } this.lanjut(); }
  tetap(k, prio, umur) { this.ucap([{ k, teks: this.pilih(k, TETAP[k]) }], prio, umur); }
  async lanjut() {
    const t = Date.now(); this.antre = this.antre.filter(a => a.basi > t); if (this.sibuk || !this.antre.length || !this.hidup) return; this.antre.sort((a, b) => b.prio - a.prio); const a = this.antre[0]; if (t < this.bebas || (a.prio < 6 && t - this.terakhir < (a.prio < 3 ? 6000 : 2500))) return;
    this.antre.shift(); this.sibuk = true;
    try { for (const b of a.bagian) { const o = typeof b === 'string' ? { teks: b } : b, rek = o.k && this.rekaman(o.k); let r = rek; if (!r) { const s = await this.suara.buat(o.teks, 10); r = { url: `/suara/${s.kunci}.wav`, detik: s.detik }; } if (Date.now() > a.basi + 4000 || !this.hidup) break; this.cast({ kind: 'host', url: r.url, teks: o.teks, detik: +r.detik.toFixed(2) }); this.terakhir = Date.now() + r.detik * 1000; await new Promise(q => setTimeout(q, r.detik * 1000 + 120)); } }
    catch (e) { if (e.message !== 'mati') this.log('Kalimat host dilewati: ' + e.message); } this.sibuk = false; this.lanjut();
  }
  /* event LIVE yang sudah dirapikan pipeline; ramai = banyak penonton aktif */
  event(e, ramai) {
    if (!this.hidup || !e.user || e.type === 'like' || e.type === 'combo' || e.type === 'viewers' || e.type === 'masuk') return; const n = namaUcap(e.user.name, this.bersih), baru = !this.disapa.has(e.user.id), P = e.user.profil;
    if (baru) { this.disapa.add(e.user.id); if (n && this.suara.antre.length < 25) this.suara.buat(NAMA.terima[0].replace('{n}', n), 2).catch(() => {}); }
    if (e.type === 'gift') { const L = e.level, t = n ? this.isi('terima', { n }) : 'Terima kasih banyak!'; if (L >= 3) this.ucap([t, { k: 'gift' + L, teks: TETAP['gift' + L][0] }], 6 + L * .5, 25); else if (this.jeda('gift' + e.user.id, 20) && this.jeda('giftkecil', ramai ? 8 : 3)) this.ucap([t], 4, 9); }
    else if (e.type === 'follow') { if (n && baru !== null && this.jeda('follow' + e.user.id, 3600) && this.jeda('follow', ramai ? 15 : 6)) this.ucap([this.isi('follow', { n })], 3, 10); }
    else if (e.type === 'share') { if (n && this.jeda('share' + e.user.id, 300) && this.jeda('share', ramai ? 15 : 6)) this.ucap([this.isi('share', { n })], 3, 10); }
    else if (baru && n) { if (P && P.beruntun >= 2 && P.pertama) { if (this.jeda('kembali', ramai ? 14 : 5)) this.ucap([this.isi('kembali', { n, k: terbilang(P.beruntun) })], 3, 14); } else if (!ramai && this.jeda('sapa', 10)) this.ucap([this.isi('sapa', { n })], 2, 10); }
  }
  /* kejadian di dalam game */
  kejadian(m) {
    if (!this.hidup) return; const n = m.nama && namaUcap(m.nama, this.bersih);
    if (m.j === 'fase' && m.fase === 'mancing') this.tetap(m.ronde <= 1 ? 'salam' : 'mulai', 5, 8); else if (m.j === 'fase' && m.fase === 'juara') { this.tetap('juara', 6, 7); if (n) this.ucap([this.isi('juaranama', { n })], 5.5, 20); }
    else if (m.j === 'bos') this.tetap(m.emas ? 'bosemas' : 'bos', 8, 6); else if (m.j === 'marah') this.tetap('marah', 7, 6); else if (m.j === 'bosakhir') { this.tetap(m.kalah ? 'menang' : 'kabur', 8, 7); if (m.kalah && n) this.ucap([this.isi('menangnama', { n })], 5, 14); }
    else if (m.j === 'sepi') this.tetap('ajak', 1, 6); else if (m.j === 'gelar' && n) { if (this.jeda('gelar', 12)) this.ucap([this.isi('gelar', { n, g: String(m.gelar) })], 3, 15); }
    else if (m.j === 'hujan' || m.j === 'emas' || m.j === 'dobel' || m.j === 'kunang' || m.j === 'kailsemua') this.tetap(m.j, 6, 6);
  }
}
module.exports = { Host, namaUcap, terbilang, TETAP };
