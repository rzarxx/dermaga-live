/* Memasang pustaka yang dibutuhkan tanpa npm: cukup node.exe.
   Berkasnya diunduh dari registry npm, dicocokkan dengan sidik jari di package-lock.json, dan hanya bagian untuk komputer ini yang disimpan. */
const fs = require('fs'), path = require('path'), https = require('https'), http = require('http'), crypto = require('crypto'), zlib = require('zlib');
const AKAR = __dirname, KUNCI = require('./package-lock.json').packages, MOD = path.join(AKAR, 'node_modules'), SINI = `bin/napi-v6/${process.platform}/${process.arch}/`;
/* wajib: game tidak jalan tanpanya. Sisanya hanya untuk suara host. */
const DAFTAR = [
  { nama: 'ws', wajib: true, ada: 'index.js' },
  { nama: 'onnxruntime-common', ada: 'dist/cjs/index.js', ambil: f => !/^dist\/esm\/|\.map$|\.d\.ts$/.test(f) },
  { nama: 'onnxruntime-node', ada: SINI + 'onnxruntime_binding.node', ambil: f => !/^(lib|script)\/|\.map$|\.d\.ts$|dxcompiler\.dll$/.test(f) && (!f.startsWith('bin/') || f.startsWith(SINI)) }
];
const terpasang = p => { try { return require(path.join(MOD, p.nama, 'package.json')).version === KUNCI['node_modules/' + p.nama].version && fs.existsSync(path.join(MOD, p.nama, p.ada)); } catch (e) { return false; } };

function unduh(url, tujuan, sidik, maju, lompat = 0) {
  return new Promise((ok, gagal) => {
    const rq = (url.startsWith('http:') ? http : https).get(url, { headers: { 'User-Agent': 'dermaga-senja' }, timeout: 30000 }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return lompat > 5 ? gagal(new Error('terlalu banyak pengalihan')) : unduh(new URL(r.headers.location, url).href, tujuan, sidik, maju, lompat + 1).then(ok, gagal); }
      if (r.statusCode !== 200) { r.resume(); return gagal(new Error('situs menjawab ' + r.statusCode)); }
      const total = Number(r.headers['content-length']) || 0, h = crypto.createHash('sha512'), w = fs.createWriteStream(tujuan); let n = 0;
      r.on('data', b => { n += b.length; h.update(b); maju(n, total); }); r.on('error', gagal); r.on('aborted', () => gagal(new Error('koneksi terputus'))); w.on('error', gagal); r.pipe(w);
      w.on('finish', () => 'sha512-' + h.digest('base64') === sidik ? ok() : gagal(new Error('berkas rusak atau berubah, tidak dipakai')));
    });
    rq.on('timeout', () => rq.destroy(new Error('situs tidak menjawab'))); rq.on('error', gagal);
  });
}
/* pembaca .tgz sederhana dan hemat memori: isi yang tidak dibutuhkan dilewati */
async function ekstrak(tgz, tujuan, ambil) {
  let sisa = Buffer.alloc(0), isi = 0, ganjal = 0, fd = null, panjang = ''; const teks = (b, a, z) => b.toString('utf8', a, z).replace(/\0[\s\S]*$/, ''); let kumpul = null;
  for await (const bagian of fs.createReadStream(tgz, { highWaterMark: 1 << 20 }).pipe(zlib.createGunzip())) {
    let b = sisa.length ? Buffer.concat([sisa, bagian]) : bagian, i = 0; sisa = Buffer.alloc(0);
    for (;;) {
      if (isi > 0) { const k = Math.min(isi, b.length - i); if (!k) break; if (fd !== null) fs.writeSync(fd, b, i, k); if (kumpul) kumpul.push(Buffer.from(b.subarray(i, i + k))); i += k; isi -= k; if (!isi) { if (fd !== null) { fs.closeSync(fd); fd = null; } if (kumpul) { panjang = teks(Buffer.concat(kumpul)); kumpul = null; } } continue; }
      if (ganjal > 0) { const k = Math.min(ganjal, b.length - i); if (!k) break; i += k; ganjal -= k; continue; }
      if (b.length - i < 512) break; const q = b.subarray(i, i + 512); i += 512; if (!q[0]) continue;
      const jenis = String.fromCharCode(q[156]), awal = teks(q, 345, 500), nama = panjang && jenis !== 'L' ? panjang : (awal ? awal + '/' : '') + teks(q, 0, 100); isi = parseInt(teks(q, 124, 136).trim(), 8) || 0; ganjal = (512 - isi % 512) % 512;
      if (jenis === 'L') { kumpul = []; continue; } panjang = '';
      const f = nama.replace(/\\/g, '/').replace(/^[^/]+\//, ''), t = path.join(tujuan, f); if ((jenis !== '0' && jenis !== '\0') || !f || !t.startsWith(tujuan + path.sep) || (ambil && !ambil(f))) continue;
      fs.mkdirSync(path.dirname(t), { recursive: true }); if (isi) fd = fs.openSync(t, 'w'); else fs.writeFileSync(t, '');
    }
    if (i < b.length) sisa = Buffer.from(b.subarray(i));
  }
  if (isi || fd !== null) throw new Error('berkas tidak lengkap');
}
(async () => {
  const kurang = DAFTAR.filter(p => !terpasang(p) && (p.wajib || !process.argv.includes('--inti'))); if (!kurang.length) return; fs.mkdirSync(MOD, { recursive: true }); console.log('    Memasang pustaka yang dibutuhkan. Hanya sekali.'); let gagal = 0;
  for (const p of kurang) {
    const k = KUNCI['node_modules/' + p.nama], tmp = path.join(MOD, '.' + p.nama + '.tgz'), baru = path.join(MOD, '.' + p.nama + '.baru'), url = process.env.SUMBER_NPM ? k.resolved.replace('https://registry.npmjs.org/', process.env.SUMBER_NPM) : k.resolved; let persen = -1;
    try {
      fs.rmSync(baru, { recursive: true, force: true }); await unduh(url, tmp, k.integrity, (n, t) => { const q = t > 5e6 ? Math.floor(n / t * 100) : -1; if (q > persen && process.stdout.isTTY) process.stdout.write(`\r    ${p.nama} ${persen = q}% dari ${Math.round(t / 1e6)} MB `); });
      await ekstrak(tmp, baru, p.ambil); if (!fs.existsSync(path.join(baru, p.ada))) throw new Error('tidak tersedia untuk ' + process.platform + ' ' + process.arch);
      const t = path.join(MOD, p.nama); fs.rmSync(t, { recursive: true, force: true }); fs.renameSync(baru, t); console.log(`${persen >= 0 ? '\r' : ''}    ${p.nama} ${k.version} terpasang.                    `);
    } catch (e) { console.log(`\n    ${p.nama} gagal dipasang: ${e.message}.${p.wajib ? '' : ' Game tetap jalan tanpa suara Bu Senja.'}`); if (p.wajib) gagal = 1; }
    finally { fs.rmSync(tmp, { force: true }); fs.rmSync(baru, { recursive: true, force: true }); }
  }
  if (gagal) { console.log('    Cek sambungan internet, lalu jalankan lagi.'); process.exitCode = 1; }
})();
