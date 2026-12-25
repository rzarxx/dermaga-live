/* Sutradara: membaca seberapa ramai LIVE, lalu menyesuaikan tempo ronde, tenaga bos, antrean, dan kejutan.
   Bila dimatikan (sutradara: false), semua nilai kembali persis seperti di config.json. */
(function () {
  const DS = window.DS, U = DS.U;
  const TEMPO = {
    sepi: { mancing: .6, bos: 1, juara: .5, giliran: 1.6, jeda: .4, bosnya: .6, kejutan: [50, 80], ajak: 26 },
    sedang: { mancing: 1, bos: 1, juara: 1, giliran: 1, jeda: 1, bosnya: 1, kejutan: [90, 140], ajak: 75 },
    ramai: { mancing: 1, bos: 1, juara: .75, giliran: .6, jeda: 1, bosnya: 1.25, kejutan: [130, 190], ajak: 0 }
  };
  class Sutradara {
    constructor(game) { this.g = game; this.aktif = new Map(); this.laju = 'sedang'; this.calon = ''; this.cek = 0; this.umur = 0; this.kuat = 1; this.nanti = U.rand(60, 90); this.ajakT = 20; this.i = 0; }
    get on() { return DS.cfg.sutradara !== false; }
    get T() { return TEMPO[this.on ? this.laju : 'sedang']; }
    catat(e) { if (e.user && e.type !== 'masuk' && e.type !== 'viewers') this.aktif.set(e.user.id, this.g.now); }
    durasi(ph) { const d = { mancing: DS.cfg.faseMancingDetik, bos: DS.cfg.faseBosDetik, juara: DS.cfg.fasePodiumDetik }[ph]; return Math.max(Math.min(d, 20), Math.round(d * this.T[ph])); }
    get giliran() { return DS.cfg.giliranDetik * (this.on && this.laju === 'ramai' && this.g.queue.length < 6 ? 1 : this.T.giliran); }
    get jeda() { return DS.cfg.jedaPancingDetik * this.T.jeda; }
    get bos() { return (DS.cfg.kekuatanBos || 1) * (this.on ? this.T.bosnya * this.kuat : 1); }
    /* bos berikutnya menyesuaikan hasil pertarungan sebelumnya: k = sisa waktu saat kalah (0..1), atau -1 bila kabur */
    hasilBos(k) { if (this.on) this.kuat = U.clamp(this.kuat * (k < 0 ? .75 : k > .6 ? 1.35 : k > .35 ? 1.12 : k < .1 ? .95 : 1), .35, 4); }
    update(dt) {
      this.umur += dt; if ((this.cek -= dt) <= 0) {
        this.cek = 5; for (const [k, t] of this.aktif) if (this.g.now - t > 60) this.aktif.delete(k); const n = this.aktif.size;
        // menit pertama belum ada data; perubahan harus bertahan dua kali periksa supaya tidak bolak-balik
        const L = this.umur < 40 ? 'sedang' : n < (this.laju === 'sepi' ? 6 : 4) ? 'sepi' : n >= (this.laju === 'ramai' ? 14 : 20) ? 'ramai' : 'sedang'; if (L !== this.laju && L === this.calon) this.laju = L; this.calon = L;
      }
      const g = this.g; if (!this.on || g.phase !== 'mancing' || g.boss || g.pendingBoss > 0) return;
      if (this.T.ajak && (this.ajakT -= dt) <= 0) { this.ajakT = this.T.ajak; g.kejadian({ j: 'sepi' }); }
      if ((this.nanti -= dt) <= 0) { this.nanti = U.rand(...this.T.kejutan); if (g.left > 16 && g.rainT <= 0 && !g.gifts.antre) this.kejutan(); }
    }
    kejutan(n) { const K = ['emas', 'dobel', 'hujan']; n = n || K[this.i++ % 3]; if (n === 'emas') this.g.kawananEmas(); else if (n === 'dobel') this.g.airPasang(); else this.g.fishRain(null); }
  }
  DS.Sutradara = Sutradara;
})();
