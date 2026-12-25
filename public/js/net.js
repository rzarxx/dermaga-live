/* Sambungan data. Lewat server lokal bila ada; bila dibuka sebagai berkas biasa, langsung ke TikFinity. */
(function () {
  const DS = window.DS;
  class Net {
    constructor(on) { this.on = on; this.server = false; this.wait = 800; this.demo = !!window.DS_DEMO; this.tik = 'terputus'; }
    start() {
      if (/^https?:$/.test(location.protocol) && !this.demo) { this.server = true; return new Promise(r => { this.first = r; this.toServer(); setTimeout(r, 2500); }); }
      this.target = new DS.kemajuan.Target(DS.cfg, (j, n) => this.on({ kind: 'capai', j, n })); const kini = () => this.on({ kind: 'target', t: this.target.status }); setTimeout(kini, 0); this.local = DS.pipeline.create({ config: DS.cfg, emit: e => { if (this.target.event(e)) kini(); this.on({ kind: 'event', ev: e }); } }); setInterval(() => this.local.tick(), 1000); if (!this.demo) this.toTik(); return Promise.resolve();
    }
    toServer() { const kunci = new URLSearchParams(location.search).get('kunci'); const s = this.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws' + (kunci ? '?kunci=' + encodeURIComponent(kunci) : '')); s.onopen = () => { this.wait = 800; }; s.onmessage = m => { let d; try { d = JSON.parse(m.data); } catch (e) { return; } if (d.kind === 'hello') { const dulu = DS.cfg.modeLive, baru = !this.first && dulu !== d.config.modeLive; Object.assign(DS.cfg, d.config); this.izin = d.izin !== false; this.alamat = d.alamat; this.pintar = d.pintar; if (baru) this.on({ kind: 'live', on: DS.cfg.modeLive }); this.tik = d.tikfinity; if (this.first) { this.first(); this.first = null; } this.on({ kind: 'status', tikfinity: d.tikfinity }); if (this.mauLog) this.log(); if (d.pintar) { this.on({ kind: 'suara', st: d.pintar.suara }); this.on({ kind: 'target', t: d.pintar.target }); } } else { if (d.kind === 'status') this.tik = d.tikfinity; if (d.kind === 'live') DS.cfg.modeLive = d.on; this.on(d); } }; s.onclose = () => { this.tik = 'server mati'; this.on({ kind: 'status', tikfinity: 'server mati' }); setTimeout(() => this.toServer(), this.wait); this.wait = Math.min(this.wait * 1.6, 8000); }; s.onerror = () => {}; }
    toTik() { let s; const again = () => { this.tik = 'terputus'; this.on({ kind: 'status', tikfinity: 'terputus' }); setTimeout(() => this.toTik(), this.wait); this.wait = Math.min(this.wait * 1.6, 10000); }; try { s = new WebSocket(DS.cfg.tikfinityUrl); } catch (e) { return again(); } s.onopen = () => { this.wait = 800; this.tik = 'tersambung'; this.on({ kind: 'status', tikfinity: 'tersambung' }); }; s.onmessage = m => this.local.push(m.data); s.onclose = again; s.onerror = () => {}; }
    live(on) { if (this.server) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'live', on })); } else { DS.cfg.modeLive = on; this.on({ kind: 'live', on }); } }
    sim(raw) { if (DS.cfg.modeLive) return; if (this.server) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'sim', raw })); } else this.local.push(raw); }
    cmd(cmd, val) { if (DS.cfg.modeLive && cmd !== 'volume' && cmd !== 'mutu') return; if (this.server) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'cmd', cmd, val })); } else this.on({ kind: 'cmd', cmd, val }); }
    log() { this.mauLog = true; if (this.server && this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'log' })); }
    laporanLatihan() { if (this.server && this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'laporan latihan' })); }
    hasil(hasil) { if (this.server && this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'hasil', hasil })); }
    kirim(o) { if (this.server && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
    /* pilihan fitur pintar; tanpa server langsung berlaku di halaman ini */
    atur(k, v) { if (this.server) this.kirim({ kind: 'atur', k, v }); else this.on({ kind: 'atur', k, v }); }
    pintarkan(apa) { this.kirim({ kind: 'pintar', apa }); }
    ukuran(w, h) { if (this.server && this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'ukuran', w, h })); }
    stat(stat) { if (this.server && this.ws.readyState === 1) this.ws.send(JSON.stringify({ kind: 'stat', stat })); }
  }
  DS.Net = Net;
})();
