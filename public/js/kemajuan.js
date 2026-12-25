/* Level, gelar, dan target bersama. Dipakai bersama oleh server (Node) dan halaman game. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else (root.DS = root.DS || {}).kemajuan = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const GELAR = [[1, 'Anak Pantai'], [3, 'Pemancing'], [6, 'Nelayan'], [10, 'Juru Mudi'], [15, 'Kapten'], [22, 'Penakluk Badai'], [30, 'Legenda Dermaga'], [45, 'Raja Laut']];
  /* xp = jumlah poin yang pernah dikumpulkan. Pemain aktif naik ke level 3 dalam satu atau dua ronde, level 10 dalam beberapa jam. */
  const level = xp => Math.min(99, 1 + Math.floor(Math.sqrt(Math.max(0, xp || 0) / 400)));
  const gelar = lv => { let g = GELAR[0][1]; for (const [m, n] of GELAR) if (lv >= m) g = n; return g; };

  /* Target seluruh penonton: tiap kelipatan memberi kejutan untuk semua orang. */
  const JENIS = { like: ['targetLike', 'malam kunang-kunang'], share: ['targetShare', 'bos emas langka'], follow: ['targetFollow', 'kail emas untuk semua'] };
  class Target {
    constructor(cfg, capai) { this.cfg = cfg; this.capai = capai; this.mulai(); }
    /* n = hitungan LIVE yang sedang dilanjutkan, supaya server yang menyala ulang tidak mengulang dari nol */
    mulai(n) { n = n || {}; this.n = { like: Math.max(n.like || 0, 0), share: n.share || 0, follow: n.follow || 0 }; this.semua0 = null; this.tadi = new Map(); this.ke = {}; for (const j in JENIS) this.ke[j] = this.kali(j); }
    batas(j) { const v = Math.round(Number(this.cfg[JENIS[j][0]])); return v > 0 ? v : 0; }
    kali(j) { const b = this.batas(j); return b ? Math.floor(this.n[j] / b) : 0; }
    event(e) {
      if (!JENIS[e.type]) return false; const j = e.type;
      if (j === 'like') { this.n.like += e.count || 1; if (e.semua) { if (this.semua0 === null) this.semua0 = e.semua - this.n.like; this.n.like = Math.max(this.n.like, e.semua - this.semua0); } }   // TikTok tidak mengirim semua like satu per satu
      else { const k = j + (e.user && e.user.id), t = Date.now(), l = this.tadi.get(k); if (j === 'follow' ? l : l && t - l < 30000) return false; this.tadi.set(k, t); this.n[j]++; }
      this.cek(); return true;
    }
    cek() { for (const j in JENIS) { const k = this.kali(j); if (k > this.ke[j]) { this.ke[j] = k; if (this.cfg.targetBersama) this.capai(j, k * this.batas(j)); } else this.ke[j] = k; } }
    get status() { const o = []; for (const j in JENIS) { const b = this.batas(j); if (b) o.push({ j, n: this.n[j], b: (this.ke[j] + 1) * b, a: this.ke[j] * b, h: JENIS[j][1] }); } return o; }
  }
  return { GELAR, level, gelar, Target };
});
