/* Jembatan TikFinity: dijalankan di PC yang membuka TikFinity, meneruskan semua event ke server game.
   Pemakaian: node jembatan.js ALAMAT-SERVER KUNCI      contoh: node jembatan.js 192.168.1.20 a1b2c3d4e5 */
const { WebSocket } = require('ws'), fs = require('fs'), path = require('path');
const [, , alamat, kunci] = process.argv, TIK = process.env.TIKFINITY_URL || 'ws://localhost:21213/';
if (!alamat || !kunci) { console.log('Pemakaian: node jembatan.js ALAMAT-SERVER KUNCI'); process.exit(1); }
const log = (...a) => console.log(new Date().toLocaleTimeString('id-ID'), ...a), host = /:\d+$/.test(alamat) ? alamat : alamat + ':3000';
let sv, tikOn = false; const kirim = o => sv && sv.readyState === 1 && sv.send(JSON.stringify(o));
function sambung(url, nama, buka, pesan, tutup) {
  let jeda = 1000, bilang = false; (function lagi() {
    const w = new WebSocket(url, { handshakeTimeout: 6000 }); let hidup = Date.now(); const j = setInterval(() => { if (Date.now() - hidup > 45000) return w.terminate(); if (w.readyState === 1) w.ping(); }, 15000);
    w.on('open', () => { jeda = 1000; bilang = false; hidup = Date.now(); log(nama + ' tersambung'); buka(w); }); w.on('pong', () => { hidup = Date.now(); }); w.on('message', d => { hidup = Date.now(); pesan(d.toString()); }); w.on('error', () => {});
    w.on('close', kode => { clearInterval(j); tutup(); if (kode === 1008) { log('Kunci salah. Lihat kunci di jendela server.'); process.exit(1); } if (!bilang) { bilang = true; log(nama + ' belum terhubung, mencoba lagi otomatis'); } setTimeout(lagi, jeda); jeda = Math.min(jeda * 1.6, 8000); });
  })();
}
sambung(`ws://${host}/ws?peran=jembatan&kunci=${encodeURIComponent(kunci)}`, 'Server game', w => { sv = w; kirim({ kind: 'status', on: tikOn }); }, () => {}, () => { sv = null; });
sambung(TIK, 'TikFinity', () => { tikOn = true; kirim({ kind: 'status', on: true }); }, d => kirim({ kind: 'tik', data: d }), () => { tikOn = false; kirim({ kind: 'status', on: false }); });
