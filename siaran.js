/* Menjalankan Chrome atau Edge tanpa jendela di server, membuka game, dan menjaga supaya siaran terus menyala. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const { WebSocket } = require('ws');
function cari(cfg) {
  const e = process.env, w = ['Google\\Chrome\\Application\\chrome.exe', 'Microsoft\\Edge\\Application\\msedge.exe'];
  return [e.CHROME_PATH, cfg.chrome, ...[e.PROGRAMFILES, e['PROGRAMFILES(X86)'], e.LOCALAPPDATA].filter(Boolean).flatMap(d => w.map(x => path.join(d, x))),
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
}
const PORT = 9333, tidur = ms => new Promise(r => setTimeout(r, ms));
const daftar = () => new Promise((ok, no) => http.get({ host: '127.0.0.1', port: PORT, path: '/json', timeout: 3000 }, r => { let s = ''; r.on('data', d => s += d); r.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { no(e); } }); }).on('error', no));
exports.mulai = function ({ port, cfg, log, folder }) {
  const exe = cari(cfg); if (!exe) return log('Chrome atau Edge tidak ditemukan di server. Pasang Google Chrome, lalu jalankan lagi. (Bisa juga isi "chrome" di config.json dengan letak berkasnya.)');
  const t = Math.max(640, Math.min(1920, cfg.siaranTinggi)), l = Math.round(t * 9 / 16 / 2) * 2, root = process.getuid && process.getuid() === 0; let anak, henti = false, pernah = '', gagal = 0;
  const args = ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(folder, '.siaran-profil')}`, `--window-size=${l + 40},${t + 200}`, `--screen-info={${l + 200}x${t + 600}}`, '--hide-scrollbars', '--force-device-scale-factor=1', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update',
    '--auto-accept-this-tab-capture', '--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns,Translate', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(root ? ['--no-sandbox'] : []), 'about:blank'];
  if (root) log('Peringatan: server dijalankan sebagai root. Sebaiknya pakai akun biasa.');
  function nyala() { if (henti) return; anak = spawn(exe, args, { stdio: 'ignore' }); anak.on('error', e => log('Chrome gagal dibuka: ' + e.message)); anak.on('exit', () => { if (!henti) { log('Browser siaran tertutup, dibuka lagi'); setTimeout(nyala, 3000); } }); kendali(anak); }
  async function kendali(ini) {
    let ws, no = 0; const tunggu = new Map(), panggil = (method, params = {}) => new Promise((ok, tidak) => { const id = ++no; tunggu.set(id, ok); ws.send(JSON.stringify({ id, method, params }), e => e && tidak(e)); setTimeout(() => { if (tunggu.delete(id)) tidak(new Error('lama')); }, 15000); });
    for (let i = 0; i < 40 && !ws; i++) { await tidur(500); try { const h = (await daftar()).find(x => x.type === 'page'); if (h) { ws = new WebSocket(h.webSocketDebuggerUrl, { maxPayload: 1e8 }); await new Promise((ok, tidak) => { ws.on('open', ok); ws.on('error', tidak); }); } } catch (e) { ws = null; } }
    if (!ws) { log('Browser siaran tidak merespons'); ini.kill(); return; } ws.on('error', () => {}); ws.on('message', d => { const m = JSON.parse(d), f = tunggu.get(m.id); if (f) { tunggu.delete(m.id); f(m.result || {}); } });
    const nilai = async (expression, g) => ((await panggil('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: !!g })).result || {}).value;
    await panggil('Page.navigate', { url: `http://localhost:${port}/?pancar=1` }).catch(() => {});
    // Isi halaman harus persis l x t, padahal bilah alamat dan pemberitahuan Chrome ikut memakan jendela. Jendela diukur dan disesuaikan terus.
    const ukur = async () => {
      const d = JSON.parse(await nilai('JSON.stringify([innerWidth,innerHeight])') || '[0,0]'); if (!d[0] || (d[0] === l && d[1] === t)) return;
      const j = await panggil('Browser.getWindowForTarget'); if (j.bounds) await panggil('Browser.setWindowBounds', { windowId: j.windowId, bounds: { width: j.bounds.width + l - d[0], height: j.bounds.height + t - d[1] } });
    };
    while (ini.exitCode === null && !henti) {
      await tidur(2000); try {
        const s = await nilai('window.DS && DS.pancar && DS.ready ? DS.pancar.status : ""'); gagal = 0; await ukur(); if (s === 'siap') { const h = await nilai('DS.pancar.mulai()', true); const i = await nilai('DS.pancar.info()'); if (h !== 'memancar') log('Siaran belum bisa dimulai: ' + (i && i.galat)); else if (pernah !== 'ya') { pernah = 'ya'; log(`Siaran video menyala, ${l}x${t}. Kartu grafis server: ${i.lunak ? 'TIDAK ADA (memakai prosesor, mutu gambar diturunkan)' : i.gpu}`); } }
      } catch (e) { if (++gagal > 4) { log('Browser siaran macet, dibuka lagi'); ini.kill(); break; } }
    }
    try { ws.close(); } catch (e) {}
  }
  const akhir = () => { henti = true; if (anak) anak.kill(); }; process.on('exit', akhir); ['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(s => process.on(s, () => { akhir(); process.exit(); }));
  nyala();
};
