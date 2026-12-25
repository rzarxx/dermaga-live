/* Partikel dan efek singkat, memakai sprite daur ulang */
(function () {
  const DS = window.DS, U = DS.U;
  class FX {
    constructor(layer, glowLayer) { this.layer = layer; this.glow = glowLayer; this.live = []; this.pool = []; this.max = 700; }
    add(o) {
      if (this.live.length >= this.max) return null;
      const s = this.pool.pop() || new PIXI.Sprite(), T = DS.art.T;
      s.texture = o.tex || T.dot; s.anchor.set(.5); s.tint = o.tint === undefined ? 0xffffff : o.tint; s.rotation = o.rot || 0; s.visible = true;
      s.blendMode = o.add ? 'add' : 'normal'; (o.layer || (o.add ? this.glow : this.layer)).addChild(s);
      const p = { s, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, drag: o.drag || 0, t: -(o.delay || 0), life: o.life || 1, s0: o.s0 === undefined ? 1 : o.s0, s1: o.s1 === undefined ? (o.s0 === undefined ? 1 : o.s0) : o.s1, a: o.a === undefined ? 1 : o.a, vr: o.vr || 0, sway: o.sway || 0, ph: Math.random() * 7, flat: o.flat || 1, floor: o.floor, end: o.end, hold: o.hold };
      s.alpha = 0; s.position.set(p.x, p.y); this.live.push(p); return p;
    }
    update(dt) {
      const L = this.live; let w = 0;
      for (let i = 0; i < L.length; i++) {
        const p = L[i], s = p.s; p.t += dt;
        if (p.t < 0) { L[w++] = p; continue; }
        p.vy += p.g * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; } p.x += p.vx * dt; p.y += p.vy * dt;
        const k = p.t / p.life;
        if (k >= 1 || (p.floor !== undefined && p.y > p.floor && p.vy > 0)) { if (p.end) p.end(p); s.visible = false; s.removeFromParent(); this.pool.push(s); continue; }
        s.position.set(p.x + (p.sway ? Math.sin(p.t * 4 + p.ph) * p.sway : 0), p.y); s.rotation += p.vr * dt;
        const sc = U.lerp(p.s0, p.s1, k); s.scale.set(sc, sc * p.flat);
        s.alpha = p.a * (p.hold ? Math.min(1, (1 - k) * 4) : 1 - k * k); L[w++] = p;
      }
      L.length = w;
    }
    splash(x, y, k = 1, layer) {
      const T = DS.art.T;
      this.add({ tex: T.ring, x, y, life: .9, s0: .25 * k, s1: 1.15 * k, a: .85, layer });
      this.add({ tex: T.ring, x, y, life: 1.2, delay: .14, s0: .15 * k, s1: .85 * k, a: .6, layer });
      const n = Math.round(6 + 5 * k); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + U.rand(-.75, .75), v = U.rand(90, 230) * Math.sqrt(k); this.add({ tex: T.drop, tint: 0xdff2ff, x: x + U.rand(-8, 8) * k, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, life: U.rand(.4, .75), s0: U.rand(.3, .6) * Math.sqrt(k), s1: .15, layer }); }
    }
    burst(x, y, tint, n = 14, v = 220, tex) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + U.rand(.3), s = U.rand(.5, 1) * v; this.add({ add: true, tex: tex || DS.art.T.spark, tint, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 2.4, g: 60, life: U.rand(.6, 1.1), s0: U.rand(.35, .7), s1: .05, vr: U.rand(-4, 4) }); } }
    confetti(x, y, n = 40, spread = 500) { const C = [0xff5a5f, 0xffd447, 0x2fc4b2, 0xff9f3c, 0xd58bff, 0xffffff]; for (let i = 0; i < n; i++) this.add({ tex: DS.art.T.white, tint: U.pick(C), x: x + U.rand(-20, 20), y, vx: U.rand(-spread, spread), vy: U.rand(-760, -260), g: 560, drag: 1.1, sway: 14, life: U.rand(1.8, 3.2), s0: U.rand(1, 1.9), flat: U.rand(.4, 1), vr: U.rand(-9, 9), rot: U.rand(6), hold: 1 }); }
    firework(x, y) {
      const T = DS.art.T, c = U.pick([0xffd447, 0xff6b81, 0x6be4ff, 0xb98bff, 0x8dff9e, 0xff9f3c]), c2 = U.pick([0xffffff, 0xffe9a8, 0xffb3d1]);
      const sx = x + U.rand(-60, 60), life = .8; for (let i = 0; i < 8; i++) this.add({ add: true, tex: T.dot, tint: 0xffe0a0, x: U.lerp(sx, x, i / 8), y: U.lerp(DS.HZ + 80, y, i / 8), delay: i * life / 8, life: .45, s0: .55, s1: .1 });
      this.add({ add: true, tex: T.glow, tint: c, x, y, delay: life, life: .7, s0: .4, s1: 2.6, a: .8 });
      for (let k = 0; k < 2; k++) { const n = k ? 14 : 26; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = (k ? 150 : 300) * U.rand(.9, 1.06); this.add({ add: true, tex: k ? T.star : T.dot, tint: k ? c2 : c, x, y, delay: life, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, drag: 1.7, life: U.rand(1.1, 1.7), s0: k ? .45 : .75, s1: .08, vr: 3 }); } }
      DS.audio && DS.audio.later(life, 'kembangapi');
    }
  }
  DS.FX = FX;
})();
