/* Pekerja suara: menjalankan model Supertonic 3 di utas terpisah supaya server dan game tidak tersendat.
   Alurnya mengikuti kode resmi Supertone (paket "supertonic", lisensi MIT). */
const { parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path');
const F = (...a) => path.join(workerData.folder, ...a), json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
let ort, S, cfg, kamus; const gaya = new Map();
const GANTI = { '\u2013': '-', '\u2011': '-', '\u2014': '-', '\u201c': '"', '\u201d': '"', '\u2018': "'", '\u2019': "'", '\u2026': '.' };

async function siap() {
  ort = require('onnxruntime-node'); const o = { intraOpNumThreads: workerData.utas, interOpNumThreads: 1, executionProviders: ['cpu'] }, buka = n => ort.InferenceSession.create(F('onnx', n + '.onnx'), o);
  cfg = json(F('onnx', 'tts.json')); kamus = json(F('onnx', 'unicode_indexer.json')); S = { dp: await buka('duration_predictor'), te: await buka('text_encoder'), ve: await buka('vector_estimator'), vo: await buka('vocoder') };
}
function ambilGaya(n) {
  if (!gaya.has(n)) { const j = json(F('voice_styles', n + '.json')), t = q => new ort.Tensor('float32', Float32Array.from(q.data.flat(Infinity)), q.dims); gaya.set(n, { ttl: t(j.style_ttl), dp: t(j.style_dp) }); }
  return gaya.get(n);
}
function rapikan(s) { s = s.normalize('NFKD').replace(/[\u2013\u2011\u2014\u201c\u201d\u2018\u2019\u2026]/g, c => GANTI[c]).replace(/[_[\]|/#\\]/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/\s+/g, ' ').trim(); if (!/[.!?;:,'")]$/.test(s)) s += '.'; return `<id>${s}</id>`; }
function acak(n) { const a = new Float32Array(n); for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(1 - Math.random())), t = 2 * Math.PI * Math.random(); a[i] = r * Math.cos(t); if (i + 1 < n) a[i + 1] = r * Math.sin(t); } return a; }

async function buat({ teks, suara, langkah, cepat }) {
  const g = ambilGaya(suara), id = Array.from(rapikan(teks)).map(c => kamus[c.codePointAt(0)]).filter(v => v !== undefined && v >= 0), n = id.length;
  const text_ids = new ort.Tensor('int64', BigInt64Array.from(id, BigInt), [1, n]), text_mask = new ort.Tensor('float32', new Float32Array(n).fill(1), [1, 1, n]), satu = o => Object.values(o)[0];
  const dur = satu(await S.dp.run({ text_ids, style_dp: g.dp, text_mask })).data[0] / cepat; if (!(dur > 0 && dur < 40)) throw new Error('durasi tidak wajar: ' + dur);
  const text_emb = satu(await S.te.run({ text_ids, style_ttl: g.ttl, text_mask })), sr = cfg.ae.sample_rate, blok = cfg.ae.base_chunk_size * cfg.ttl.chunk_compress_factor, dim = cfg.ttl.latent_dim * cfg.ttl.chunk_compress_factor, L = Math.floor((dur * sr + blok - 1) / blok);
  let x = new ort.Tensor('float32', acak(dim * L), [1, dim, L]); const latent_mask = new ort.Tensor('float32', new Float32Array(L).fill(1), [1, 1, L]), f1 = v => new ort.Tensor('float32', Float32Array.of(v), [1]);
  for (let i = 0; i < langkah; i++) x = satu(await S.ve.run({ noisy_latent: x, text_emb, style_ttl: g.ttl, text_mask, latent_mask, current_step: f1(i), total_step: f1(langkah) }));
  return wav(satu(await S.vo.run({ latent: x })).data, Math.min(L * blok, Math.floor(dur * sr)), sr);
}
/* kerasnya disamakan antar kalimat, ujungnya dihaluskan supaya tidak "klik" */
function wav(d, n, sr) {
  n = Math.min(n, d.length); let puncak = 0; for (let i = 0; i < n; i++) { const v = Math.abs(d[i]); if (v > puncak) puncak = v; } const k = puncak > .01 ? Math.min(4, .89 / puncak) : 1, halus = Math.floor(sr * .008), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, d[i] * k * Math.min(1, i / halus, (n - 1 - i) / halus))) * 32767), 44 + i * 2); return { wav: b, detik: n / sr };
}
siap().then(() => parentPort.postMessage({ siap: true }), e => parentPort.postMessage({ gagal: String(e && e.message || e) }));
parentPort.on('message', async m => { try { const r = await buat(m); parentPort.postMessage({ no: m.no, detik: r.detik, wav: r.wav }); } catch (e) { parentPort.postMessage({ no: m.no, galat: String(e && e.message || e) }); } });
