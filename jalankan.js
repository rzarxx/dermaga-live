/* Penjaga server: bila server berhenti mendadak, dinyalakan lagi dalam 2 detik dengan mode LIVE yang sama. */
const { fork } = require('child_process'), path = require('path'), fs = require('fs'), arg = process.argv.slice(2); let live = arg.includes('--live'), anak = null, tutup = false; const jatuh = [];
[process.stdout, process.stderr].forEach(o => o.on('error', () => {}));
const setel = () => { try { return JSON.parse(fs.readFileSync(path.join(process.env.DATA_DERMAGA || path.join(__dirname, 'data'), 'pengaturan.json'), 'utf8')); } catch (e) { return {}; } };
async function kabari(isi) { const c = setel(); if (!c.penjaga || !live) return; try { await require('./pintar/penjaga.js').kirim(c.ntfyServer || 'https://ntfy.sh', c.ntfyTopik, 'Server game berhenti', isi, true); } catch (e) { console.error('  Pemberitahuan ke HP gagal: ' + e.message); } }
function mulai() {
  anak = fork(path.join(__dirname, 'server.js'), [...arg.filter(a => a !== '--live'), ...(live ? ['--live'] : [])], { cwd: __dirname }); anak.on('message', m => { if (m && m.live !== undefined) live = m.live; });
  anak.on('exit', async (kode, sinyal) => {
    if (tutup || kode === 0 || kode === 3 || sinyal === 'SIGINT') return process.exit(kode || 0); const t = Date.now(); while (jatuh.length && t - jatuh[0] > 600000) jatuh.shift(); jatuh.push(t);
    if (jatuh.length > 5) { console.error('\n  Server berhenti 6 kali dalam 10 menit. Kirim pesan galat di atas untuk diperiksa.\n'); await kabari('Server berhenti berkali-kali dan tidak dinyalakan lagi. Buka PC dan jalankan MULAI-SEMUA.bat.'); return process.exit(1); }
    console.error('\n  Server berhenti mendadak. Dinyalakan lagi...\n'); setTimeout(mulai, 2000); if (jatuh.length === 1) kabari('Server berhenti mendadak dan sedang dinyalakan lagi otomatis. Cek layar LIVE Anda.');
  });
}
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(s => process.on(s, () => { tutup = true; if (anak) anak.kill('SIGTERM'); setTimeout(() => process.exit(), 1500).unref(); })); process.on('exit', () => anak && anak.kill());
mulai();
