/* Pemantau fps dan pengatur mutu. Tujuannya: stabil di atas 30 fps, termasuk di PC lemah. */
(function () {
  const DS = window.DS;
  /* r = ketajaman kanvas, air = ketajaman air, tAir/tLatar/tLangit = digambar ulang tiap berapa bingkai, fps = batas bingkai per detik */
  const MUTU = [
    { n: 'penuh', r: 1, air: .75, tAir: 1, tLatar: 1, tLangit: 3, fx: 700, hias: 1, dok: 2, fps: 60 },
    { n: 'tinggi', r: 1, air: .5, tAir: 2, tLatar: 2, tLangit: 4, fx: 480, hias: 1, dok: 3, fps: 60 },
    { n: 'sedang', r: .85, air: .4, tAir: 1, tLatar: 2, tLangit: 4, fx: 340, hias: 1, dok: 3, fps: 30 },
    { n: 'hemat', r: .7, air: .33, tAir: 2, tLatar: 3, tLangit: 6, fx: 220, hias: 0, dok: 0, fps: 30 },
    { n: 'ringan', r: .55, air: .25, tAir: 2, tLatar: 4, tLangit: 12, fx: 140, hias: 0, dok: 0, fps: 30 },
    { n: 'darurat', r: .42, air: .16, tAir: 3, tLatar: 10, tLangit: 40, fx: 80, hias: 0, dok: 0, fps: 30 }
  ];
  DS.MUTU = MUTU;
  class Perf {
    constructor(app, world) {
      this.app = app; this.w = world; this.f = []; this.sum = 0; this.fps = 60; this.low = this.up = this.t = this.naik = 0; this.q = -1;
      const gl = app.renderer.gl, x = gl && gl.getExtension('WEBGL_debug_renderer_info'); this.gpu = gl ? String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : 'tidak diketahui';
      this.gpuNama = this.gpu.replace(/^ANGLE \([^,]*, /, '').replace(/ \(0x.*$| Direct3D.*$|, D3D.*$|, OpenGL.*$/i, '').replace(/\((R|TM)\)/gi, '').replace(/\s+/g, ' ').trim(); this.lunak = /swiftshader|basic render|llvmpipe|software/i.test(this.gpu);
      const m = String(DS.cfg.mutu || 'otomatis').toLowerCase(), i = MUTU.findIndex(k => k.n === m); this.kunci = i >= 0; this.set(i >= 0 ? i : this.lunak ? 5 : 1);
    }
    get max() { return Math.min(MUTU[this.q].fps, DS.cfg.fpsMaks || 60); }
    set(q) { q = Math.max(0, Math.min(MUTU.length - 1, q)); if (q === this.q) return; this.q = q; const m = MUTU[q]; this.w.aturMutu(m); if (this.app.renderer.resolution !== m.r) this.app.renderer.resize(1080, 1920, m.r); this.t = this.low = this.up = 0; this.f.length = 0; this.sum = 0; }
    /* pilih: nama mutu, atau 'otomatis' */
    pilih(n) { const i = MUTU.findIndex(k => k.n === n); this.kunci = i >= 0; if (i >= 0) this.set(i); }
    tick(d) {
      if (d <= 0 || d > 2) return; this.f.push(d); this.sum += d; while (this.sum > 1.5 && this.f.length > 3) this.sum -= this.f.shift(); this.fps = this.f.length / this.sum; this.t += d; if (this.kunci || this.t < 1.6) return;
      const b = this.max; if (this.fps < b * .8) { this.low += d; this.up = 0; if (this.low > 1.2) { this.naik++; this.set(this.fps < b * .25 ? 5 : this.fps < b * .5 ? this.q + 2 : this.q + 1); } }
      else { this.low = 0; if (this.fps > b * .95 && this.q > 0) { this.up += d; if (this.up > 30 + this.naik * 60) this.set(this.q - 1); } }
    }
    get teks() { return `${Math.round(this.fps)} fps, mutu ${MUTU[this.q].n}`; }
  }
  DS.Perf = Perf;
})();
