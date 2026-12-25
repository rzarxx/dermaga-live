/* Suara: disintesis dengan Web Audio. Tiga jalur volume terpisah: musik, efek, suasana.
   Berkas di public/audio/ dengan nama yang sesuai (mis. musik.mp3, gift6.mp3) otomatis menggantikan suara sintesis. */
(function () {
  const DS = window.DS, U = DS.U;
  const SC = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99, 880, 1046.5];      // pentatonik
  class Sound {
    constructor() { this.v = { musik: .5, efek: .8, suasana: .5, host: .9 }; this.hostSampai = 0; this.last = {}; this.buf = {}; }
    init() {
      if (this.ac) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const a = this.ac = new AC(); this.out = a.createGain(); const cp = a.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; this.out.connect(cp); cp.connect(a.destination);
      const bus = k => { const g = a.createGain(); g.gain.value = this.v[k]; g.connect(this.out); return g; }; this.bMusik = bus('musik'); this.sfx = bus('efek'); this.amb = bus('suasana'); this.bHost = bus('host'); this.duck = a.createGain(); this.duck.connect(this.bMusik); this.mus = a.createGain(); this.mus.gain.value = .62; this.mus.connect(this.duck);
      const d = a.createDelay(1), fb = a.createGain(), wet = a.createGain(); d.delayTime.value = .33; fb.gain.value = .36; wet.gain.value = .32; this.mus.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.duck);
      // gema untuk efek besar
      const rv = a.createConvolver(), ln = a.sampleRate * 2.2, ir = a.createBuffer(2, ln, a.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < ln; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ln, 2.6); } rv.buffer = ir; const rg = a.createGain(); rg.gain.value = .3; this.gema = a.createGain(); this.gema.connect(this.sfx); this.gema.connect(rv); rv.connect(rg); rg.connect(this.sfx);
      const len = a.sampleRate * 2, b = this.nb = a.createBuffer(1, len, a.sampleRate), x = b.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = l * .86 + (Math.random() * 2 - 1) * .32; x[i] = l; }
      const loop = (f, g, rate, type = 'lowpass') => { const s = a.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; const q = a.createBiquadFilter(); q.type = type; q.frequency.value = f; const v = a.createGain(); v.gain.value = g; s.connect(q); q.connect(v); v.connect(this.amb); s.start(); return v; };
      const lfo = (p, f, k) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.value = k; o.connect(g); g.connect(p); o.start(); };
      const w1 = loop(480, .26, .7), w2 = loop(1500, .06, 1.1); lfo(w1.gain, .11, .15); lfo(w2.gain, .17, .05); this.wind = loop(850, 0, 1); lfo(this.wind.gain, .23, .05); this.rainV = loop(6000, 0, 1.6); this.nextAmb = a.currentTime + 2; this.next = a.currentTime + .3; this.step = 0;
      (this.files || []).forEach(f => fetch('audio/' + encodeURIComponent(f)).then(q => q.arrayBuffer()).then(q => a.decodeAudioData(q)).then(q => { this.buf[f.replace(/\.[^.]+$/, '').toLowerCase()] = q; }).catch(() => console.warn('Suara gagal dibaca: ' + f)));
    }
    resume() { this.init(); if (this.ac && this.ac.state === 'suspended') this.ac.resume(); }
    get on() { return this.ac && this.ac.state === 'running'; }
    volume(k, v) { this.v[k] = v; const g = { musik: this.bMusik, efek: this.sfx, suasana: this.amb, host: this.bHost }[k]; if (g) g.gain.setTargetAtTime(v, this.ac.currentTime, .05); }
    tone(f, t, d, v = .2, type = 'sine', f2, to = this.sfx, atk = .006) { const a = this.ac, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + .03); }
    noise(t, d, v, f, f2, type = 'lowpass', q = .8, to = this.sfx, atk = .002) { const a = this.ac, s = a.createBufferSource(); s.buffer = this.nb; s.loop = true; const b = a.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random()); s.stop(t + d + .03); }
    pluck(f, t, v = .2, to = this.mus) { this.tone(f, t, 1.3, v, 'sine', 0, to); this.tone(f * 2.76, t, .28, v * .28, 'sine', 0, to); this.tone(f * 5.4, t, .09, v * .14, 'sine', 0, to); }
    gong(f, t, v = .4) { [1, 1.48, 2.02, 2.7, 3.4].forEach((k, i) => this.tone(f * k, t, 3.6 / (1 + i * .5), v / (1 + i * 1.3), 'sine', 0, this.gema, .02)); }
    file(k, to, loop) { const b = this.buf[k]; if (!b) return null; const s = this.ac.createBufferSource(); s.buffer = b; s.loop = !!loop; s.connect(to); s.start(); return s; }
    /* musik mengecil sebentar saat efek besar */
    redam(d) { const t = this.ac.currentTime, g = this.duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.25, t, .1); g.setTargetAtTime(1, t + d, .6); }
    /* suara host: kalimat diputar bergantian, musik dan suasana mengecil selama ia bicara */
    async host(url, detik, mulai) {
      if (!this.on) return; try { const r = await fetch(url); if (!r.ok) return; const b = await this.ac.decodeAudioData(await r.arrayBuffer()), t = Math.max(this.ac.currentTime + .03, this.hostSampai); if (t - this.ac.currentTime > 12) return; const s = this.ac.createBufferSource(); s.buffer = b; s.connect(this.bHost); s.start(t); this.hostSampai = t + b.duration + .08; this.redam(t - this.ac.currentTime + b.duration); const g = this.sfx.gain, v = this.v.efek; g.cancelScheduledValues(t); g.setTargetAtTime(v * .55, t, .08); g.setTargetAtTime(v, t + b.duration, .3); if (mulai) setTimeout(() => mulai(b.duration), (t - this.ac.currentTime) * 1000); } catch (e) { console.warn('Suara host tidak bisa diputar: ' + e.message); }
    }
    later(s, n) { if (this.on) this.play(n, s); }
    play(n, delay = 0) {
      if (!this.on) return; const t = this.ac.currentTime + delay + .005, gap = { cebur: .08, dapat: .07, hati: .1, tarik: .08, guntur: .5, kembangapi: .09, gabung: .08, lempar: .05, raung: .5 }[n] || .03; if (!delay) { if (t - (this.last[n] || 0) < gap) return; this.last[n] = t; }
      if (/^(gift[3-6]|bos|menang|kalah|juara)$/.test(n)) this.redam({ gift3: 1.5, gift4: 3, gift5: 5, gift6: 8 }[n] || 2); if (!delay && this.file(n, this.sfx)) return;
      const T = (...a) => this.tone(...a), X = (...a) => this.noise(...a), G = this.gema, run = (a, st, v, ty = 'triangle', d = .28, t0 = 0, to = this.sfx) => a.forEach((f, i) => T(f, t + t0 + i * st, d, v, ty, 0, to)), brass = (fs, t0, d, v) => fs.forEach(f => { T(f, t + t0, d, v, 'sawtooth', f * 1.003, G, .05); T(f * 1.006, t + t0, d, v * .6, 'sawtooth', f, G, .07); });
      switch (n) {
        case 'lempar': X(t, .22, .22, 900, 3800, 'bandpass', 1.4); break;
        case 'cebur': X(t, .26, .3, 2600, 500); T(420, t, .16, .1, 'sine', 130); break;
        case 'gigit': T(880, t, .08, .13, 'square'); T(1175, t + .09, .1, .13, 'square'); break;
        case 'dapat': run([523, 659, 784], .06, .13); break;
        case 'langka': run([587, 740, 880, 1175], .07, .15); break;
        case 'epik': run([523, 659, 784, 1047, 1319], .08, .17, 'triangle', .35, 0, G); T(262, t, .8, .12, 'triangle'); break;
        case 'legendaris': run([523, 659, 784, 1047, 1319, 1568, 2093], .09, .19, 'triangle', .5, 0, G); brass([262, 330, 392], .3, 1.6, .06); break;
        case 'hati': T(U.rand(900, 1300), t, .09, .05, 'sine', 1700); break;
        case 'gabung': run([392, 587], .07, .09, 'sine', .2); X(t, .2, .12, 1800, 500); break;
        case 'follow': run([523, 784, 1047], .1, .16, 'triangle', .35, 0, G); break;
        case 'share': T(220, t, .5, .16, 'sawtooth', 223); T(277, t, .5, .12, 'sawtooth', 280); break;
        /* enam tingkat gift: makin tinggi makin panjang dan megah */
        case 'gift1': run([1047, 1319, 1568, 2093], .055, .15, 'sine', .4); T(3136, t + .24, .7, .06, 'sine', 0, G); break;
        case 'gift2': run([784, 988, 1175, 1568, 1976, 2349], .07, .15, 'triangle', .4, 0, G); run([1568, 1976, 2349, 3136], .06, .07, 'sine', .3, .6); X(t + .1, .5, .16, 3000, 900); break;
        case 'gift3': X(t, .7, .36, 400, 3600, 'bandpass', .8, G); run([392, 523, 659, 784, 1047, 1319], .09, .18, 'triangle', .5, .25, G); brass([262, 330, 392], .8, 1.2, .07); this.gong(98, t + .8, .22); break;
        case 'gift4': brass([110, 138.6, 164.8], 0, 1, .13); brass([110, 138.6, 164.8], 1.15, 1.5, .13); run([523, 659, 784, 1047, 784, 1047, 1319, 1568], .13, .17, 'triangle', .5, .5, G); this.gong(82, t, .3); this.gong(110, t + 1.7, .28); break;
        case 'gift5': { this.gong(65, t, .42); T(196, t + .3, 2.6, .24, 'sine', 330, G, .5); T(294, t + 2.4, 2.8, .2, 'sine', 165, G, .4); T(392, t + 5.2, 2.4, .16, 'sine', 250, G, .4); brass([146.8, 220, 293.7], 1.2, 2.2, .09); brass([174.6, 261.6, 349.2], 3.5, 2.6, .1); run(SC, .11, .13, 'sine', .9, .8, G); run(SC.slice().reverse(), .1, .1, 'sine', .9, 4, G); this.gong(98, t + 3.5, .3); break; }
        case 'gift6': { [0, 2.2, 4.4, 6.6].forEach((d, i) => this.gong([55, 65, 73, 82][i], t + d, .5)); T(62, t, 2.6, .4, 'sawtooth', 38, G, .3); X(t, 3, .34, 700, 90, 'lowpass', .8, G, .4); [0, .28, .56, 1.1, 1.38, 1.66, 2.2, 2.48, 2.76, 3.3, 3.58, 3.86].forEach(d => { T(86, t + 1 + d, .3, .5, 'sine', 40); X(t + 1 + d, .1, .16, 900, 200); }); [[146.8, 220, 293.7], [174.6, 261.6, 349.2], [196, 293.7, 392], [220, 329.6, 440]].forEach((c, i) => brass(c, 1 + i * 1.65, 1.8, .11)); brass([146.8, 220, 293.7, 440, 587.3], 7.6, 3.4, .1); run([587, 698, 880, 1175, 1397, 1760, 2349], .12, .16, 'triangle', .9, 7.6, G); run(SC, .09, .1, 'sine', .7, 5, G); break; }
        case 'jaring': X(t, .5, .3, 500, 3000, 'bandpass'); run([392, 523, 659, 784, 1047], .08, .13); break;
        case 'hujanikan': run([784, 880, 1047, 1175, 1319, 1568], .05, .15); X(t, 1.2, .2, 3000, 800); break;
        case 'tarik': X(t, .1, .22, 400, 1600, 'bandpass', 2); T(180, t, .1, .15, 'square', 90); break;
        case 'pukul': T(150, t, .16, .35, 'sine', 46); X(t, .09, .22, 1500, 300); break;
        case 'meriam': case 'kembangapi': T(110, t, .5, .36, 'sine', 32); X(t, .6, .34, 1500, 120); if (n === 'kembangapi') X(t + .16, .7, .08, 7000, 3500, 'highpass'); break;
        case 'guntur': X(t, 2.8, .7, 700, 50, 'lowpass', .8, G); X(t, .12, .4, 3500, 900); T(55, t, 1.6, .3, 'sine', 28); break;
        case 'ombak': X(t, 2.2, .6, 260, 1900, 'lowpass', .6, G, .5); X(t + .5, 1.8, .3, 4200, 600, 'lowpass', .6, G, .2); break;
        case 'raung': T(92, t, 1.3, .34, 'sawtooth', 44, G, .1); T(97, t, 1.2, .24, 'square', 50, G, .1); X(t, 1.2, .3, 900, 130, 'lowpass', 1, G); break;
        case 'marah': [0, .5].forEach(d => { T(120, t + d, 1, .34, 'sawtooth', 52, G, .05); X(t + d, .9, .3, 1300, 150, 'lowpass', 1, G); }); run([466, 440, 466, 440, 466, 440], .12, .13, 'square', .12); break;
        case 'bos': [0, .42, .84].forEach(d => T(233, t + d, .36, .19, 'sawtooth', 311, G)); this.gong(58, t, .5); T(58, t, 1.8, .4, 'sine', 40); break;
        case 'menang': run([523, 523, 659, 784, 659, 784, 1047], .12, .2, 'triangle', .4, 0, G); brass([262, 392, 523], .85, 1.8, .1); this.gong(131, t + .85, .3); break;
        case 'peti': run([1319, 1568, 1976, 2349, 2637], .07, .11, 'sine', .6, 0, G); for (let i = 0; i < 16; i++) T(U.rand(2200, 4200), t + .5 + i * .13, .12, .05, 'sine'); break;
        case 'kalah': [392, 370, 349, 294].forEach((f, i) => brass([f / 2, f / 2 * 1.19], i * .34, i === 3 ? 1.6 : .4, .11)); [0, .2, .4, .6].forEach(d => T(130, t + d, .16, .3, 'sawtooth', 78, G)); break;
        case 'juara': run([392, 523, 659, 784, 1047, 784, 1047], .14, .2, 'triangle', .45, 0, G); brass([196, 262, 330], 1, 1.9, .1); this.gong(98, t + 1, .3); break;
        case 'detik': T(1000, t, .05, .1, 'square'); break;
        case 'mulai': run([523, 659, 784], .11, .16); break;
        case 'camar': [0, .22, .4].forEach(d => T(U.rand(1250, 1500), t + d, .17, .05, 'triangle', U.rand(850, 1000), this.amb, .03)); break;
        case 'jangkrik': for (let i = 0; i < 9; i++) T(4300, t + i * .055, .035, .035, 'sine', 0, this.amb, .008); break;
      }
    }
    update(world, boss) {
      if (!this.on) return; const a = this.ac, t = a.currentTime; if (t - (this.lu || 0) > .2) { this.lu = t; this.wind.gain.setTargetAtTime(world.storm * .5 + .02, t, .4); this.rainV.gain.setTargetAtTime(world.rain * .2, t, .4); }
      if (t > this.nextAmb) { this.nextAmb = t + U.rand(2.5, 7); if (world.storm < .2 && !this.buf.suasana) this.play(world.dusk > .45 && Math.random() < .8 ? 'jangkrik' : 'camar'); }
      // musik dari berkas (musik, musik-bos, suasana) bila ada
      const want = boss && this.buf['musik-bos'] ? 'musik-bos' : this.buf.musik ? 'musik' : ''; if (want !== (this.trk || '')) { if (this.trkS) this.trkS.stop(); this.trkS = want ? this.file(want, this.duck, true) : null; this.trk = want; } if (this.buf.suasana && !this.ambS) this.ambS = this.file('suasana', this.amb, true);
      if (want) return; if (this.next < t - 1) this.next = t; const beat = boss ? (boss.marah ? .17 : .2) : .31;
      while (this.next < t + .35) {
        const s = this.step++, n = this.next, bar = Math.floor(s / 16) % 4, r = U.rng(bar * 97 + (s % 16) * 13 + Math.floor(s / 64) % 3 * 7), M = this.mus;
        if (boss) { if (s % 4 === 0) this.tone([73.4, 73.4, 87.3, 65.4][bar], n, .5, .55, 'triangle', 0, M); if (s % 4 === 0) this.tone(120, n, .16, .5, 'sine', 42, M); if (s % 8 === 4) this.noise(n, .12, .3, 2400, 700, 'bandpass', 1, M); if (r() < .5) this.pluck(SC[Math.floor(r(6))] * .5, n, .22); if (s % 2 === 0) this.tone(SC[[0, 2, 1, 3][bar]] * .5, n, .16, .1, 'sawtooth', 0, M); if (s % 32 === 0) [146.8, 174.6, 220].forEach(f => this.tone(f, n, 2.8, .06, 'sawtooth', 0, M, .3)); }
        else { if (s % 8 === 0) this.tone([146.8, 110, 130.8, 98][bar], n, 2.1, .34, 'triangle', 0, M, .03); if (s % 16 === 0) [1, 1.5, 2].forEach(k => this.tone([146.8, 110, 130.8, 98][bar] * k, n, 4.4, .055, 'triangle', 0, M, 1.1)); if (s % 4 === 0 || r() < .4) this.pluck(SC[Math.floor(r(8))], n, s % 4 ? .13 : .22); if (s % 16 === 12) this.tone(SC[Math.floor(r(5)) + 3], n, 1.5, .07, 'triangle', 0, M, .16); if (s % 32 === 0) this.tone(73.4, n, 3, .2, 'sine', 0, M, .02); if (s % 4 === 2) this.noise(n, .05, .05, 6500, 0, 'highpass', .7, M); }
        this.next += beat;
      }
    }
  }
  DS.audio = new Sound();
})();
