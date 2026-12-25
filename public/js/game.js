/* Aturan main: pemain, antrean, memancing, bos, ronde, dan reaksi terhadap event LIVE */
(function () {
  const DS = window.DS, U = DS.U, A = DS.art;
  const AR = DS.AREA, BOATS = DS.BOAT.x, BOAT_Y = DS.BOAT.y, PINTU = AR.kiri + 43;   // PINTU = tangga tempat naik ke dermaga

  /* tempat berdiri: 3 baris x 10. Nomor genap diisi dulu, jadi saat sepi pemancing lebih besar dan lega. */
  function makeSlots(max) {
    const S = []; DS.ROWS.forEach((R, row) => { for (let i = 0; i < 10; i++) S.push({ row, i, x: AR.kiri + 60 + i * (AR.kanan - AR.kiri - 120) / 9, y: R.y, s: R.s, dir: i < 2 ? 1 : i > 7 ? -1 : i % 4 < 2 ? 1 : -1, free: true }); });
    const out = [S[24]]; for (const odd of [0, 1]) for (;;) { let b = null, bv = -1; for (const s of S) if (s.i % 2 === odd && !out.includes(s)) { const v = Math.min(...out.map(o => Math.hypot(o.x - s.x, (o.y - s.y) * 1.25))) * (1 + s.row * .22); if (v > bv) { bv = v; b = s; } } if (!b) break; out.push(b); }
    return out.slice(0, U.clamp(max, 1, 30));
  }

  class Game {
    constructor(world, hud) {
      this.w = world; this.hud = hud; this.now = 1; this.players = new Map(); this.chars = []; this.queue = []; this.slots = makeSlots(DS.cfg.maksPemancing); this.boatSlots = BOATS.map(x => ({ x, free: true })); this.round = 0; this.likes = 0; this.goal = DS.cfg.likeUntukHujanIkan; this.floats = []; this.thrown = []; this.tasks = []; this.gifts = new DS.Gifts(this); this.boss = null; this.ship = null; this.pod = null; this.rainT = 0; this.kinds = ['gurita', 'hiu', 'naga']; this.kindI = Math.floor(U.rand(3)); this.mt = 0; this.ht = 0; this.pendingBoss = 0; this.hatIds = new Set(); this.seenFollow = new Set(); this.sut = new DS.Sutradara(this); this.kinds = Array.isArray(DS.cfg.urutanBos) && DS.cfg.urutanBos.filter(k => DS.BOSS[k]).length ? DS.cfg.urutanBos.filter(k => DS.BOSS[k]) : this.kinds; this.emasSampai = this.pasang = this.kunang = 0; this.bosEmas = 0; this.kirimT = 5; this.tabung = {};
      try { JSON.parse(localStorage.getItem('dermaga-topi') || '[]').forEach(i => this.hatIds.add(i)); } catch (e) {}
      const k = this.keeper = new DS.Char({ id: 'warung', name: 'Bu Senja' }, world, { x: world.wp(142, 0)[0], y: world.wp(0, 219)[1], scale: .49, noPlate: true, noRod: true, look: { style: 'hijab', hijab: '#e5584f', hat: null, top: '#fff0d2', top2: '#e5584f', fit: 'batik', glasses: false, skin: '#e9b184' } }); k.set('counter'); k.shadow.visible = k.legA.visible = k.legB.visible = false; world.L.mid.addChild(k.c); this.tipT = 1.5; this.tipI = 0;
      this.setPhase('mancing');
    }

    /* ---------- pemain ---------- */
    player(u) {
      let p = this.players.get(u.id);
      if (!p) { p = { id: u.id, name: u.name, avatar: u.avatar, pts: 0, dmg: 0, gift: 0, big: 0, goldUntil: 0, x2Until: 0, readyAt: 0, tarikAt: 0, hat: this.hatIds.has(u.id), last: this.now, ch: null, prio: 0 }; this.players.set(u.id, p); }
      p.name = u.name; if (u.avatar && !p.avatar) p.avatar = u.avatar; p.last = this.now; if (u.profil) this.kenali(p, u.profil); return p;
    }
    /* ingatan: level, gelar, dan koleksi dari siaran sebelumnya */
    kenali(p, f) {
      if (p.xp === undefined) { p.xp = f.xp; p.lv = f.lv; p.ikan = new Set(f.ikan); } p.beruntun = f.beruntun;
      if (f.pertama && f.kali > 1 && !p.disapa) { p.disapa = true; this.hud.toast('topi', p, f.beruntun > 1 ? `kembali! <b>${f.beruntun} siaran berturut-turut</b>` : `kembali lagi! Siaran ke-<b>${f.kali}</b>`, 'follow'); this.keeperSay(`Halo lagi, *${p.name}*!`, 3); }
    }
    pengalaman(p, v) {
      if (!DS.cfg.ingatan || !(v > 0) || p.id === 'warung') return; const K = DS.kemajuan; if (p.xp === undefined) { p.xp = 0; p.lv = 1; p.ikan = new Set(); } p.xp += v; const o = this.tabung[p.id] = this.tabung[p.id] || { xp: 0, ikan: {} }; o.xp += v; const lv = K.level(p.xp); if (lv <= p.lv) return;
      const lama = K.gelar(p.lv), g = K.gelar(lv); p.lv = lv; if (p.ch && !p.ch.dead) p.ch.paintPlate(); if (g !== lama) { if (p.ch && !p.ch.dead) this.w.fx.burst(p.ch.x, p.ch.y - 130 * p.ch.scale, 0x9dffb0, 16, 230, A.T.star); this.hud.toast('topi', p, `naik gelar: <b>${g}</b>`, 'epik'); this.kejadian({ j: 'gelar', nama: p.name, gelar: g }); }
    }
    koleksi(p, f) {
      if (!DS.cfg.ingatan || p.id === 'warung') return; if (!p.ikan) { p.xp = p.xp || 0; p.lv = p.lv || 1; p.ikan = new Set(); } const o = this.tabung[p.id] = this.tabung[p.id] || { xp: 0, ikan: {} }; o.ikan[f.id] = (o.ikan[f.id] || 0) + 1; if (p.ikan.has(f.id)) return;
      p.ikan.add(f.id); const n = p.ikan.size, m = DS.FISH.length; if (n === m) { this.hud.banner({ kind: 'menang', title: 'KOLEKSI LENGKAP!', sub: `<b>${this.hud.esc(p.name)}</b> sudah menangkap semua ${m} jenis`, dur: 4.5 }); DS.audio.play('legendaris'); } return n;
    }
    onLevel(p) { if (this.now - (p.tanyaLv || -99) < 12) return; p.tanyaLv = this.now; if (!DS.cfg.ingatan) return; const lv = p.lv || 1, t = `Level ${lv}, ${DS.kemajuan.gelar(lv)}. Koleksi ${p.ikan ? p.ikan.size : 0}/${DS.FISH.length}`; if (p.ch && !this.pod) p.ch.say(t); else this.hud.toast('ikan', p, t); }
    /* kabar untuk server: dipakai host bersuara, laporan, dan ingatan */
    kejadian(d) { if (this.saatKejadian) this.saatKejadian(d); }
    setor() { if (this.saatTangkap && Object.keys(this.tabung).length) this.saatTangkap(this.tabung); this.tabung = {}; }
    /* kejutan dari sutradara */
    kawananEmas() { this.emasSampai = this.now + 20; this.hud.banner({ kind: 'mulai', title: 'KAWANAN IKAN EMAS!', sub: 'Ketik <b>PANCING</b> dalam 20 detik, dapat kail emas', dur: 4.2 }); DS.audio.play('epik'); this.kejadian({ j: 'emas' }); for (let i = 0; i < 26; i++) this.after(i * .22, () => { const x = U.rand(40, 1000), y = DS.HZ + U.rand(70, 210); this.w.fx.add({ tex: A.T.fish.koi, x, y, vx: U.rand(120, 260), vy: U.rand(-430, -300), g: 620, rot: -.5, vr: 1.6, s0: .42, life: 1.25, hold: 1, end: q => this.w.fx.splash(q.x, y, .6) }); this.w.fx.splash(x, y, .6); }); }
    airPasang() { this.pasang = this.now + 30; this.hud.banner({ kind: 'ikan', title: 'AIR PASANG!', sub: 'Semua poin <b>x2</b> selama 30 detik', dur: 4.2 }); DS.audio.play('ombak'); this.kejadian({ j: 'dobel' }); }
    /* hadiah target bersama, untuk semua penonton */
    capai(j, n) {
      const K = U.fmt(n);
      if (j === 'like') { this.kunang = this.now + 60; this.hud.banner({ kind: 'kunang', title: 'MALAM KUNANG-KUNANG', sub: `${K} like tercapai! Ikan langka naik selama 1 menit`, dur: 5 }); DS.audio.play('epik'); this.kejadian({ j: 'kunang' }); }
      else if (j === 'share') { this.bosEmas++; this.hud.banner({ kind: 'emas', title: 'BOS EMAS DIPANGGIL!', sub: `${K} share tercapai! Poin melawannya x2`, dur: 5 }); DS.audio.play('bos'); if (!this.boss && this.phase === 'mancing' && !this.pendingBoss) this.pendingBoss = 6; }
      else { this.players.forEach(p => { if (p.ch) this.gold(p, 30); }); this.chars.forEach(c => { if (c.state === 'idle') this.cast(c); }); this.hud.banner({ kind: 'mulai', title: 'KAIL EMAS UNTUK SEMUA!', sub: `${K} awak baru di siaran ini`, dur: 5 }); DS.audio.play('legendaris'); this.kejadian({ j: 'kailsemua' }); }
    }
    join(p, prio = 0) {
      p.prio = Math.max(p.prio, prio); if (p.ch) { if (p.ch.leaving && !this.queue.length) p.ch.leaving = false; return p.ch; }
      if (!this.queue.includes(p)) { this.queue.push(p); p.qAt = this.now; }
      this.queue.sort((a, b) => b.prio - a.prio || a.qAt - b.qAt); this.manage(); return p.ch;
    }
    spawn(p) {
      const s = this.slots.find(s => s.free); if (!s) return; s.free = false; const R = this.w.rows[s.row];
      const c = new DS.Char(p, this.w, { x: PINTU, y: s.y + 46, scale: s.s }); c.slot = s; c.layer = R; c.dir = 1; c.born = this.now; c.set('walk'); this.hop(c, PINTU + 6, s.y, s.s, s.row, () => c.set('walk')); c.hop.naik = 1; c.c.alpha = 0; this.w.fx.splash(PINTU, s.y + 60, .8); R.body.addChild(c.c); R.plate.addChild(c.plate); p.ch = c; p.last = this.now; this.chars.push(c); DS.audio.play('gabung'); return c;
    }
    remove(c) { c.slot.free = true; if (c.boat) this.dropBoat(c); c.pl.ch = null; c.pl.prio = 0; if (c.bob) this.dropBob(c); this.chars.splice(this.chars.indexOf(c), 1); c.destroy(); }
    manage() {
      while (this.queue.length && this.slots.some(s => s.free)) this.spawn(this.queue.shift());
      const stay = c => c.leaving || c.boat || c.pl.wantBoat || c.state === 'walk' || c.pl.goldUntil > this.now, busy = c => stay(c) || c.bob || c.state === 'cast' || c.state === 'pull';
      if (this.queue.length) {
        // giliran: yang diam lebih dulu, lalu yang sudah paling lama berdiri. Pengirim gift boleh lebih lama.
        const go = this.chars.filter(c => c.leaving).length, vip = this.queue[0].prio > 0; if (go >= Math.min(3, this.queue.length)) return; if (this.boss && !vip) return;
        const turn = this.sut.giliran, ok = c => !stay(c) && (this.now - c.pl.last > (vip ? 4 : 18) || this.now - c.born > (vip ? 12 : turn)) && (!c.pl.prio || this.now - c.born > turn * 2);
        const c = this.chars.filter(ok).sort((a, b) => a.pl.prio - b.pl.prio || (this.now - b.pl.last > 18) - (this.now - a.pl.last > 18) || a.born - b.born)[0]; if (c) c.leaving = true;
      } else if (this.chars.length > 5) { const c = this.chars.find(c => !busy(c) && this.now - c.pl.last > 240); if (c) c.leaving = true; }
    }

    /* ---------- poin ---------- */
    award(p, pts, ch) {
      if (this.phase === 'juara' || !pts) return 0; let v = pts * (p.x2Until > this.now ? 2 : 1) * (this.calm ? 2 : 1) * (this.pasang > this.now ? 2 : 1); v = Math.round(v); p.pts += v; this.pengalaman(p, v); if (v > 0 && !p.reach) p.reach = this.now; return v;
    }
    top() { return [...this.players.values()].filter(p => p.pts > 0).sort((a, b) => b.pts - a.pts || a.reach - b.reach); }
    hero() {
      const a = [...this.players.values()], big = a.filter(p => p.big > 0).sort((x, y) => y.big - x.big || y.gift - x.gift)[0]; if (big) return { pl: big, why: 'Pemanggil kapal megah' };
      const g = a.filter(p => p.gift > 0).sort((x, y) => y.gift - x.gift)[0]; if (g) return { pl: g, why: 'Pendukung terbesar ronde ini' };
      const d = a.filter(p => p.dmg > 0).sort((x, y) => y.dmg - x.dmg)[0]; return d ? { pl: d, why: 'Paling gigih melawan bos' } : null;
    }
    float(text, color, x, y, size = 30, dur = 1.5) { const s = new PIXI.Sprite(A.label(text, color, size)), h = s.texture.width * .56 + 4; s.anchor.set(.5); this.w.L.top.addChild(s); this.floats.push({ s, x: U.clamp(x, AR.kiri + h, AR.kanan - h), y: U.clamp(y, AR.atas + 90 + (this.w.cam || 0), AR.bawah - 40 + (this.w.cam || 0)), t: 0, dur }); s.position.set(this.floats[this.floats.length - 1].x, this.floats[this.floats.length - 1].y); if (this.floats.length > 60) { const o = this.floats.shift(); o.s.destroy(); } }
    throwAt(tex, x0, y0, x1, y1, dur, end) { const s = A.spr(tex, x0, y0); this.w.L.fx.addChild(s); this.thrown.push({ s, x0, y0, x1, y1, t: 0, dur, end, h: 130 }); }

    /* ---------- memancing ---------- */
    cast(c) { if (!c || c.leaving || this.boss || this.phase === 'juara' || c.hopT > 0 || !(c.state === 'idle' || c.state === 'cheer' || c.state === 'sad')) return false; c.fishS.visible = false; c.dir = c.boat ? (c.x < 500 ? 1 : -1) : c.slot.dir; c.set('cast'); c.threw = false; DS.audio.play('lempar'); return true; }
    dropBob(c) { if (c.bob) { c.bob.done = true; c.bob.s.destroy(); c.bob = null; } }
    roll(luck) { const T = DS.TIERS, w = { biasa: T.biasa.w, langka: T.langka.w * luck, epik: T.epik.w * luck * (luck > 1 ? 1.25 : 1), legendaris: T.legendaris.w * luck * (luck > 1 ? 1.5 : 1) }; let r = U.rand(w.biasa + w.langka + w.epik + w.legendaris), t = 'biasa'; for (const k in w) { if (r < w[k]) { t = k; break; } r -= w[k]; } const L = DS.FISH.filter(f => f.t === t && Math.random() < (f.w || 1)); return U.pick(L.length ? L : DS.FISH.filter(f => f.t === t && !f.w)); }
    luck(p) { return (p.goldUntil > this.now ? 2.6 : 1) * (this.w.rain > .5 ? 1.35 : 1) * (this.kunang > this.now ? 1.6 : 1); }
    caught(c, f, quiet, massal) {
      const p = c.pl, T = DS.TIERS[f.t], v = this.award(p, f.p, c), y = c.y - 150 * c.scale; const baru = this.koleksi(p, f), nama = baru ? `${f.n} (baru, ${baru}/${DS.FISH.length})` : f.n; c.fishS.texture = A.T.fish[f.id]; c.fishS.scale.set((f.t === 'legendaris' ? 1 : f.t === 'epik' ? .9 : .7) * c.dir, f.t === 'legendaris' ? 1 : f.t === 'epik' ? .9 : .7); c.fishS.visible = true; c.set('cheer'); c.cheer = f.t === 'biasa' ? 2 : 3.4;
      this.float('+' + v, T.c, c.x, y - 34, f.t === 'biasa' ? 34 : 44, 1.9); if (!quiet || f.t !== 'biasa') this.float(nama, T.c, c.x, y, f.t === 'biasa' ? 22 : 28, 1.9);
      DS.audio.play(f.t === 'biasa' ? 'dapat' : f.t); if (f.t === 'langka') this.w.fx.burst(c.x, y + 20, 0x5fd3ff, 9, 170);
      if (f.t === 'epik') { this.w.fx.burst(c.x, y + 20, 0xd58bff, 20, 280, A.T.star); this.hud.toast('ikan', p, `dapat <b>${f.n}</b>, ikan Epik! +${v}`, 'epik'); }
      if (f.t === 'legendaris' && massal) this.w.fx.burst(c.x, y + 20, 0xffd447, 8, 260, A.T.star); else if (f.t === 'legendaris') { this.w.fx.burst(c.x, y + 20, 0xffd447, 34, 420, A.T.star); this.w.fx.confetti(c.x, y, 36, 420); this.w.shake = 7; this.w.fx.add({ add: true, tex: A.T.sinar, tint: 0xffd447, x: c.x, y: y + 10, life: 2.6, s0: .5, s1: 1.1, vr: .8 }); this.hud.toast('ikan', p, `dapat <b>${f.n}</b>, LEGENDARIS! +${v}`, 'legendaris'); this.keeperSay(`Wah! ${p.name} dapat *${f.n}*!`); }
      if (!massal && (f.t === 'epik' || f.t === 'legendaris')) this.chars.forEach(o => { if (o !== c && Math.abs(o.x - c.x) < (f.t === 'epik' ? 200 : 999)) this.after(U.rand(.1, .5), () => { if (!o.dead) o.lakukan('tepuk', 2.2); }); });
    }

    /* ---------- event dari LIVE ---------- */
    handle(e) {
      if (!e.user || e.type === 'viewers' || e.type === 'masuk') return; this.sut.catat(e); const p = this.player(e.user);
      if (e.type === 'chat') {
        if (e.cmd === 'pancing') this.onPancing(p); else if (e.cmd === 'tarik') this.onTarik(p); else if (e.cmd === 'level') this.onLevel(p); else if (DS.cfg.balonKomentar && p.ch && e.text && !this.pod && !(this.boss && p.ch.slot.row === 0)) p.ch.say(e.text);
      } else if (e.type === 'like') this.onLike(p, e.count);
      else if (e.type === 'follow') this.onFollow(p); else if (e.type === 'share') this.onShare(p); else if (e.type === 'combo') this.hud.combo(p, e.gift, e.count); else if (e.type === 'gift') this.onGift(p, e);
    }
    onPancing(p) {
      if (this.boss && /lawan|naik/.test(this.boss.state)) { p.want = true; return this.onTarik(p); }
      const c = this.join(p); p.want = true; if (this.emasSampai > this.now && !(p.goldUntil > this.now + 15)) { this.gold(p, 20); p.readyAt = 0; }
      if (!c) { const i = this.queue.indexOf(p) + 1; if (!p.qTold || this.now - p.qTold > 20) { p.qTold = this.now; this.hud.toast('antre', p, `antrean ke-<b>${i}</b>, gift didahulukan`); } return; }
      this.tryCast(c);
    }
    tryCast(c) { const p = c.pl; if (!p.want || this.now < p.readyAt) return; if (this.cast(c)) { p.want = false; p.readyAt = this.now + this.sut.jeda; } }
    onTarik(p) {
      const c = this.join(p), b = this.boss;
      if (!b) { if (c && c.state === 'wait') { c.waitDur = Math.max(c.st + .65, c.waitDur - 1); } else if (c && !this.pod && this.now - (p.hint || 0) > 15) { p.hint = this.now; c.say('Bos belum muncul. Ketik *pancing* dulu'); } return; }
      if (!/lawan|naik/.test(b.state) || this.now < p.tarikAt) return; p.tarikAt = this.now + DS.cfg.jedaTarikDetik;
      const crit = Math.random() < .12; let d = U.rand(8, 13) * (p.goldUntil > this.now ? 2 : 1) * (crit ? 2.5 : 1); if (c && c.state !== 'walk' && !(c.hopT > 0)) { c.dir = c.x < b.x ? 1 : -1; c.set('tug'); } DS.audio.play('tarik'); this.damage(p, d, 0, crit);
    }
    damage(p, d, heavy, crit) {
      const b = this.boss; if (!b || !/lawan|naik/.test(b.state)) return; if (b.stun > 0) d *= 1.5; d = Math.max(1, Math.round(d)); const m = b.mouth, x = m.x + U.rand(-230, 230), y = m.y + U.rand(-110, 40); const nyata = Math.min(d, Math.ceil(b.hp)); p.dmg += nyata; this.award(p, nyata * (b.emas ? 2 : 1)); this.float('-' + d + (crit ? '!' : ''), crit ? '#ffd447' : heavy ? '#ff9f6b' : '#ffffff', x, y, crit || heavy ? 40 : 28, 1); if (heavy) { DS.audio.play('pukul'); this.w.fx.burst(x, y, 0xffb04a, 12, 260); this.w.shake = Math.max(this.w.shake, 5); } else if (crit) this.w.fx.burst(x, y, 0xffd447, 9, 220);
      if (b.hit(d)) this.bossDown(p);
    }
    onLike(p, n) {
      this.likes += n; p.like = (p.like || 0) + n; const add = Math.floor(p.like / 10); if (add) { p.like -= add * 10; if (p.ch || p.pts) this.award(p, add); } this.hud.liked(p, n);
      const k = Math.min(5, 1 + Math.floor(n / 6)); if (p.ch) for (let i = 0; i < k; i++) this.w.fx.add({ tex: A.T.heart, x: p.ch.x + U.rand(-26, 26), y: p.ch.y - 120 * p.ch.scale, vy: U.rand(-130, -80), sway: 12, life: U.rand(1, 1.6), delay: i * .09, s0: .5, s1: .85 }); DS.audio.play('hati');
      if (this.likes >= this.goal) { this.likes = Math.min(this.likes - this.goal, this.goal * .5); this.goal = Math.min(Math.round(this.goal * 1.15), DS.cfg.likeUntukHujanIkan * 3); this.fishRain(p); }
    }
    fishRain(p) { this.rainT = 10; this.rainN = 0; DS.audio.play('hujanikan'); this.hud.banner({ kind: 'ikan', title: 'HUJAN IKAN!', sub: p ? `${this.hud.esc(p.name)} mengisi umpan sampai penuh` : 'Bar umpan penuh', dur: 3.6 }); this.kejadian({ j: 'hujan' }); if (this.boss && this.boss.state === 'lawan') this.damage(p || { dmg: 0, pts: 0, x2Until: 0 }, this.boss.max * .1, 1); }
    onFollow(p) {
      const first = !this.seenFollow.has(p.id); this.seenFollow.add(p.id); const had = p.hat; p.hat = true; this.hatIds.add(p.id); this.saveHats(); this.join(p, 0); if (p.ch && !had) { p.ch.rebuild(); this.w.fx.burst(p.ch.x, p.ch.y - 130 * p.ch.scale, 0xffd447, 16, 230, A.T.star); }
      if (first) { this.award(p, 25); this.hud.toast('topi', p, 'jadi awak kapal! Dapat <b>topi kapten</b>', 'follow'); DS.audio.play('follow'); p.want = true; if (p.ch && p.ch.state === 'idle') this.tryCast(p.ch); this.keeperSay(`Selamat datang awak baru, *${p.name}*!`); }
    }
    saveHats() { try { localStorage.setItem('dermaga-topi', JSON.stringify([...this.hatIds].slice(-600))); } catch (e) {} }
    onShare(p) { const on = p.x2Until > this.now; p.x2Until = this.now + 60; this.join(p, 0); p.wantBoat = true; p.want = true; if (!on) { this.hud.toast('perahu', p, 'naik perahu! <b>Poin x2</b> selama 1 menit', 'share'); DS.audio.play('share'); } }
    onGift(p, e) {
      p.gift += e.total; p.giftAll = (p.giftAll || 0) + e.total; if (e.level >= 4) p.big += e.total; this.hud.comboEnd(p); this.join(p, p.giftAll); this.gifts.add(p, e);
    }
    gold(p, s) { p.goldUntil = Math.min(Math.max(p.goldUntil, this.now) + s, this.now + 600); }
    /* tugas terjadwal mengikuti jam game, bukan jam browser */
    after(s, fn) { this.tasks.push({ at: this.now + s, fn }); }

    /* ---------- bos ---------- */
    spawnBoss(kind) {
      if (this.boss) return; const k = kind || this.kinds[this.kindI++ % this.kinds.length], emas = this.bosEmas > 0, n = Math.max(3, this.chars.length); this.pendingBoss = 0; this.calm = false; const x = 490;
      this.boss = new DS.Boss(this, k, Math.round((90 + n * 58) * (this.kuatBos = this.sut.bos) * (emas ? 1.3 : 1)), x); if (emas) { this.bosEmas--; this.boss.jadiEmas(); } this.bossT = this.phase === 'bos' ? this.left : DS.cfg.faseBosDetik; this.w.camGoal = DS.CAM; this.w.weather(1, 1); DS.audio.play('bos'); this.hud.boss(this.boss); this.hud.banner({ kind: emas ? 'emas' : 'bos', title: this.boss.name.toUpperCase() + '!', sub: 'Ketik <b>TARIK</b> bareng-bareng!' + (emas ? ' Poin x2' : ''), dur: 3 }); this.bosAwal = this.bossT; this.kejadian({ j: 'bos', bos: DS.BOSS[k].n, emas });
      this.chars.forEach(c => { this.dropBob(c); c.fishS.visible = false; if (c.state !== 'walk' && !c.leaving) { c.set('tug'); c.st = 1; } }); this.tipT = 99;
    }
    /* ombak menyapu: pemancing terjatuh saat dilewati */
    sapu(x) { this.chars.forEach(c => { if (!c.basah && c.x < x && c.x > x - 260 && !c.hop && c.state !== 'walk') { c.basah = 1; c.dir = c.x > 490 ? 1 : -1; c.set('jatuh'); this.w.fx.splash(c.x, c.y - 30, 1.3); } }); }
    catatBos(kalah, p) { const best = [...this.players.values()].sort((a, b) => (b.dmg - (b.dmg0 || 0)) - (a.dmg - (a.dmg0 || 0)))[0]; this.sut.hasilBos(kalah ? U.clamp(this.bossT / Math.max(1, this.bosAwal)) : -1); this.kejadian({ j: 'bosakhir', bos: DS.BOSS[this.boss.kind].n, kalah, nama: kalah && best ? best.name : '' }); (this.bosRonde = this.bosRonde || []).push({ nama: this.boss.name, kalah }); }
    bossLolos() { const b = this.boss; this.catatBos(false); b.leave(); this.w.weather(0, 0); this.hud.banner({ kind: 'lolos', title: 'BOS KABUR!', sub: `Tenaganya sisa ${U.fmt(b.hp)}. Balas di ronde depan!`, dur: 4.6 }); }
    brace() { this.chars.forEach(c => { c.takut = U.rand(.9, 1.5); }); }
    bossDown(p) {
      const b = this.boss; this.catatBos(true); DS.audio.play('menang'); this.w.weather(0, 0); this.w.flash = .5; this.w.fx.confetti(480, 700, 90, 700); this.after(1.1, () => this.peti()); for (let i = 0; i < 7; i++) this.after(.4 + i * .5, () => this.w.fx.firework(U.rand(140, 940), U.rand(300, 560))); const L = [...this.players.values()].filter(q => q.dmg > (q.dmg0 || 0)), sum = L.reduce((s, q) => s + q.dmg - (q.dmg0 || 0), 0) || 1; let best = null;
      L.forEach(q => { const d = q.dmg - (q.dmg0 || 0); if (!best || d > best.d) best = { q, d }; const v = this.award(q, 50 + Math.round(400 * d / sum)); q.dmg0 = q.dmg; if (q.ch) { q.ch.set('cheer'); q.ch.cheer = 5; this.float('+' + v, '#ffd447', q.ch.x, q.ch.y - 210 * q.ch.scale, 42, 2.6); } });
      this.chars.forEach(c => { if (c.state === 'tug') { c.set('cheer'); c.cheer = 5; } }); this.hud.banner({ kind: 'menang', title: 'BOS KALAH!', sub: best ? `Paling gigih: <b>${this.hud.esc(best.q.name)}</b>` : '', dur: 4.5 });
    }
    /* menang: peti harta muncul dan koin menyembur ke semua pemancing */
    peti() { const x = 490, y = AR.bawah + 60, W = this.w, s = A.spr(A.T.peti, x, y + 120, .5, .9), g = A.spr(A.T.sinar, x, y - 60); g.blendMode = 'add'; g.alpha = 0; W.L.boss.addChild(g, s); let t = 0; DS.audio.play('peti'); this.thrown.push({ s, x0: x, y0: y + 120, x1: x, y1: y, t: 0, dur: 4, h: 0, tiap: dt => { t += dt; const k = U.back(U.clamp(t / .7)); s.position.set(x, U.lerp(y + 160, y, k) + Math.sin(t * 3) * 5); s.scale.set(1.25); s.alpha = g.alpha = U.clamp((4 - t) * 2); g.position.set(x, s.y - 60); g.rotation = t * .5; g.scale.set(1.1); if (t > .5 && t < 3.3 && Math.random() < .7) W.fx.add({ tex: A.T.koin, x: x + U.rand(-40, 40), y: s.y - 90, vx: U.rand(-430, 430), vy: U.rand(-1050, -560), g: 1150, life: 2, s0: U.rand(.7, 1.1), vr: 7, hold: 1 }); }, end: () => g.destroy() }); }
    bossGone() {
      const win = this.boss.hp <= 0; this.w.camGoal = 0; this.tipT = 3; this.chars.forEach(c => { c.basah = 0; if (c.pl.x2Until > this.now + 12 && !c.boat) c.pl.wantBoat = true; }); this.boss.destroy(); this.boss = null; this.hud.boss(null); this.players.forEach(q => q.dmg0 = q.dmg); this.w.weather(0, 0); this.chars.forEach(c => { if (c.state === 'tug') c.set('idle'); if (c.pl.want) this.tryCast(c); });
      if (win && this.phase === 'bos') { this.calm = true; this.keeperSay('Laut tenang! Poin pancing *x2* sampai podium!', 5); }
    }

    /* ---------- ronde ---------- */
    get total() { return this.lamaFase; }
    setPhase(ph) {
      this.phase = ph; this.left = this.lamaFase = this.sut.durasi(ph); this.lastSec = 0;
      if (ph === 'mancing') { this.round++; this.calm = false; this.goal = DS.cfg.likeUntukHujanIkan; this.likes = Math.min(this.likes, this.goal * .5); if (this.pod) this.pod.out = true; this.players.forEach((p, k) => { p.pts = p.dmg = p.dmg0 = p.gift = p.big = p.reach = 0; if (!p.ch && !this.queue.includes(p) && this.now - p.last > 1200) this.players.delete(k); }); this.w.weather(0, 0); this.shower = U.rand(.35, .5); DS.audio.play('mulai'); if (this.bosEmas > 0 && this.pendingBoss <= 0) this.pendingBoss = 14; if (this.nextRoundBoss) { this.nextRoundBoss = false; this.pendingBoss = 8; } this.chars.forEach(c => { if (c.state === 'cheer') c.cheer = .5; if (c.pl.want) this.tryCast(c); }); if (this.round > 1) this.hud.banner({ kind: 'mulai', title: `RONDE ${this.round}`, sub: 'Ketik <b>PANCING</b>, poin mulai dari nol!', dur: 3.4 }); }
      if (ph === 'bos') { if (!this.boss) this.pendingBoss = 2; this.w.weather(1, 1); }
      if (ph === 'juara') { const kabur = this.boss && this.boss.state !== 'mati'; if (kabur) this.bossLolos(); this.pendingBoss = 0; this.calm = false; this.w.weather(0, 0); const t = this.top(), h = this.hero(); this.result = { top: t.slice(0, 3), hero: h }; if (this.saatHasil) this.saatHasil({ ronde: this.round, juara: t.slice(0, 3).map(p => ({ nama: p.name, poin: p.pts })), bos: this.bosRonde || [] }); this.bosRonde = []; if (!kabur) this.chars.forEach(c => { this.dropBob(c); c.fishS.visible = false; if (c.state !== 'walk') { c.set('cheer'); c.cheer = 6; } }); const buka = () => { if (this.phase === 'juara' && t.length) this.pod = new DS.Podium(this, t, h); this.hud.podium(true); }; this.hud.podium(false); if (this.boss) this.after(kabur ? 5.2 : 3, buka); else buka(); }
      this.hud.phase(this); this.kejadian({ j: 'fase', fase: ph, ronde: this.round, nama: ph === 'juara' && this.result.top[0] ? this.result.top[0].name : '' });
    }
    next() { this.setPhase(this.phase === 'mancing' ? 'bos' : this.phase === 'bos' ? 'juara' : 'mancing'); }
    keeperSay(t, d = 4.5) { this.keeper.say(t); this.keeper.bubT = 4.5; this.tipT = Math.max(9, d + 5); }

    /* ---------- perahu ---------- */
    boardBoat(c) {
      const b = this.boatSlots.find(b => b.free); c.pl.wantBoat = false; if (!b) return; b.free = false; const s = A.spr(A.T.sampan[this.boatSlots.indexOf(b)], 1240, BOAT_Y, .5, .62); s.scale.set(.74); this.w.rows[3].body.addChild(s); c.boat = { b, s, st: 'datang', ph: U.rand(7), t: 0 };
    }
    dropBoat(c) { const o = c.boat; o.b.free = true; this.leavers = this.leavers || []; this.leavers.push(o.s); c.boat = null; }
    hop(c, tx, ty, ts, row, done) { c.hop = { x0: c.x, y0: c.y, s0: c.scale, tx, ty, ts, t: 0, done, row }; c.hopT = 1; }
    boatStep(c, dt) {
      const o = c.boat; if (!o) return; o.t += dt; const bob = Math.sin(this.now * 1.7 + o.ph) * 3; if (o.st === 'datang' && this.boss) return this.dropBoat(c); if (o.st === 'datang') { o.s.x = U.to(o.s.x, o.b.x, 2.3, dt); if (Math.random() < dt * 9) this.w.fx.splash(o.s.x + 90, BOAT_Y + 10, .45); if (o.s.x - o.b.x < 5 && !c.hop && !c.bob && c.state !== 'pull' && c.state !== 'cast' && c.state !== 'walk') { o.st = 'naik'; this.hop(c, o.b.x, BOAT_Y + 4, DS.BOAT.s, 3, () => { o.st = 'laut'; this.w.fx.splash(o.b.x, BOAT_Y + 12, 1); if (this.boss) { c.set('tug'); c.st = 1; } else { this.cast(c); } }); } }
      o.s.y = BOAT_Y + bob; o.s.rotation = Math.sin(this.now * 1.3 + o.ph) * .04;
      if (o.st === 'laut') { c.x = o.b.x; c.y = BOAT_Y + 4 + bob; if ((c.pl.x2Until < this.now || this.boss) && !c.hop && !c.bob && c.state !== 'cast' && c.state !== 'pull') { o.st = 'pulang'; this.hop(c, c.slot.x, c.slot.y, c.slot.s, c.slot.row, () => { if (c.boat) this.dropBoat(c); }); } }
    }

    /* ---------- tiap bingkai ---------- */
    step(c, dt) {
      const w = this.w; if (c.boat || c.pl.wantBoat) { if (!c.boat && !this.boss && c.state !== 'walk' && !c.leaving) this.boardBoat(c); this.boatStep(c, dt); }
      if (c.hop) { const h = c.hop; h.t = Math.min(1, h.t + dt / .75); const e = h.t; c.x = U.lerp(h.x0, h.tx, e); c.y = U.lerp(h.y0, h.ty, e) - Math.sin(e * Math.PI) * (h.naik ? 34 : 70); if (h.naik) c.c.alpha = h.naik > 0 ? Math.min(1, e * 2.4) : 1 - e; c.scale = U.lerp(h.s0, h.ts, e); if (h.t > .5 && !h.sw) { h.sw = 1; const R = w.rows[h.row]; if (h.row === 3) R.body.addChildAt(c.c, 0); else R.body.addChild(c.c); R.plate.addChild(c.plate); c.layer = R; } if (h.t >= 1) { c.hop = null; c.hopT = 0; c.scale = h.ts; if (h.naik > 0) c.c.alpha = 1; if (c.state !== 'tug') c.set('idle'); h.done && h.done(); if (c.dead) return; } }
      const s = c.state;
      if (c.leaving && !c.hop && !c.bob && !c.boat && (s === 'idle' || s === 'cheer' || s === 'sad' || s === 'tug')) { c.fishS.visible = false; c.set('walk'); c.out = true; }
      if (s === 'walk' && c.hop) return;
      if (s === 'walk') {
        if (c.out && !c.leaving) c.out = false; if (!c.sapa && !c.out && Math.abs(c.slot.x - c.x) < 4) { c.sapa = 1; this.after(.4, () => { if (!c.dead) c.lakukan('lambai', 1.6); }); } const g = c.out ? PINTU : c.slot.x, v = 235 * c.scale * dt, d = g - c.x; c.dir = d < 0 ? -1 : 1; if (Math.abs(d) <= v) { c.x = g; if (c.out) { this.hop(c, PINTU + 7, c.y + 48, c.scale * .9, c.slot.row, () => this.remove(c)); c.hop.naik = -1; this.w.fx.splash(PINTU, c.y + 60, .8); return; } c.dir = c.slot.dir; c.set('idle'); if (this.boss) { c.set('tug'); c.st = 1; c.dir = c.x < this.boss.x ? 1 : -1; } else { if (c.pl.goldUntil > this.now) this.cast(c); else this.tryCast(c); } } else c.x += Math.sign(d) * v;
      } else if (s === 'cast') {
        if (!c.threw && c.st > .5) { c.threw = true; const p = c.tip, sp = A.spr(c.pl.goldUntil > this.now ? A.T.bobberGold : A.T.bobber, p.x, p.y, .5, .7); sp.scale.set(.8 * c.scale); w.rows[c.boat && c.boat.st === 'laut' ? 3 : c.slot.row].body.addChild(sp); c.bob = { s: sp, x0: p.x, y0: p.y, x1: c.x + c.dir * U.rand(40, 72) * c.scale, y1: c.boat ? BOAT_Y + 20 : c.y + 70 * DS.ROWS[c.slot.row].ps + U.rand(-4, 4), t: 0, x: p.x, y: p.y }; }
        if (c.bob) { const b = c.bob; b.t = Math.min(1, b.t + dt / .42); b.x = U.lerp(b.x0, b.x1, b.t); b.y = U.lerp(b.y0, b.y1, b.t) - Math.sin(b.t * Math.PI) * 60; if (b.t >= 1) { w.fx.splash(b.x, b.y, .55); DS.audio.play('cebur'); const g = c.pl.goldUntil > this.now; c.waitDur = g ? U.rand(1.6, 3) : U.rand(4, 8.5) * (w.rain > .5 ? .8 : 1); c.nib = false; const o = w.shadows.filter(o => !o.lure).sort((m, n) => Math.hypot(m.x - b.x, m.y - b.y) - Math.hypot(n.x - b.x, n.y - b.y))[0]; if (o && Math.hypot(o.x - b.x, o.y - b.y) < 420) o.lure = b; c.set('wait'); } }
        else if (c.st > 1.2) c.set('idle');
      } else if (s === 'wait') {
        const b = c.bob; if (!b) return c.set('idle'); const nib = c.st > c.waitDur - .6; b.y = b.y1 + Math.sin(this.now * 3 + b.x) * 2.5 + (nib ? 9 + Math.sin(this.now * 34) * 4 : 0); if (nib && !c.nib) { c.nib = true; w.fx.splash(b.x, b.y, .4); this.float('!', '#ffd447', c.x + c.dir * 26, c.y - 118 * c.scale, 40, .8); DS.audio.play('gigit'); }
        if (c.st >= c.waitDur) c.set('pull');
      } else if (s === 'pull') {
        const b = c.bob; if (!b) return c.set('idle'); b.x = b.x1 + Math.sin(this.now * 21) * 9; b.y = b.y1 + 5; if (Math.random() < dt * 10) w.fx.splash(b.x, b.y, .45); if (c.st > (c.pl.goldUntil > this.now ? .7 : 1.3)) { const f = this.roll(this.luck(c.pl)); w.fx.splash(b.x, b.y, 1.1); DS.audio.play('cebur'); this.dropBob(c); this.caught(c, f); }
      } else if (s === 'cheer') { if (c.st > (c.cheer || 2)) { c.fishS.visible = false; c.dir = c.slot.dir; c.set('idle'); if (this.boss) { c.set('tug'); c.st = 1; } else if (c.pl.goldUntil > this.now && !c.leaving) this.cast(c); else this.tryCast(c); } }
      else if (s === 'jatuh') { if (c.st > 2.7) c.set('sad'); } else if (s === 'sad') { if (c.st > 2.6) c.set('idle'); }
      else if (s === 'idle') { if (this.boss && (this.boss.state === 'lawan' || this.boss.state === 'naik') && !c.hop) { c.set('tug'); c.st = 1; c.dir = c.x < this.boss.x ? 1 : -1; } else if (c.st > .4 && !c.hop) { if (c.pl.goldUntil > this.now) this.cast(c); else if (c.pl.want) this.tryCast(c); } }
    }
    /* papan nama: dua ketinggian per baris, digeser ke samping seperlunya sehingga tidak pernah bertumpuk */
    layoutPlates() {
      const groups = {}, G = 7, H = 37; for (const c of this.chars) {
        const laut = c.boat && c.boat.st === 'laut', diam = c.state !== 'walk' && !c.hop && !c.out; c.hw = c.pw * .375 + 2; const lv = laut ? 0 : c.slot.i % 2, base = laut ? BOAT_Y + 4 : c.slot.y;
        c.plateY = base - 122 * (laut ? DS.BOAT.s * (this.lega ? 1.1 : 1) : c.slot.s * (this.lega ? 1.27 : 1)) - lv * H; c.still = c.still && diam ? c.still + 1 : diam ? 1 : 0;
        if (diam) (groups[laut ? 'laut' : c.slot.row + '-' + lv] = groups[laut ? 'laut' : c.slot.row + '-' + lv] || []).push(c);
      }
      const solid = []; for (const k in groups) {
        const L = groups[k].sort((a, b) => a.x - b.x || a.born - b.born); L.forEach(c => c.gx = U.clamp(c.x, AR.kiri + c.hw, AR.kanan - c.hw));
        for (let i = 1; i < L.length; i++) L[i].gx = Math.max(L[i].gx, L[i - 1].gx + L[i - 1].hw + L[i].hw + G); for (let i = L.length - 1; i >= 0; i--) L[i].gx = Math.min(L[i].gx, i === L.length - 1 ? AR.kanan - L[i].hw : L[i + 1].gx - L[i + 1].hw - L[i].hw - G);
        const ganti = L.some(c => c.pw !== c.pw0); L.forEach(c => { c.pw0 = c.pw; c.px = c.pa < .06 || ganti ? c.gx : c.px + (c.gx - c.px) * .22; c.paGoal = c.still > 10 && (c.pa > .5 || L.every(o => o === c || Math.abs(o.px - o.gx) < 3 || o.pa < .06)) ? 1 : 0; solid.push(c); });
      }
      // yang sedang berjalan: namanya tampil hanya di tempat yang lowong
      for (const c of this.chars) if (!solid.includes(c)) { if (c.hop) c.pa = 0; c.px = U.clamp(c.x, AR.kiri + c.hw, AR.kanan - c.hw); c.paGoal = c.state === 'walk' && !c.hop && !solid.some(o => Math.abs(o.plateY - c.plateY) < 36 && Math.abs(o.px - c.px) < o.hw + c.hw + 26) ? 1 : 0; solid.push(c); }
      // bila sepi, yang berdiri di nomor ganjil pindah ke nomor genap supaya semua kembali besar
      if (!this.lega && !this.queue.length && this.chars.length < 13 && !this.boss) { const c = this.chars.find(c => c.slot.i % 2 && c.state === 'idle' && !c.boat && !c.hop && !c.leaving && !c.bob), s = c && this.slots.find(s => s.free && s.row === c.slot.row && !(s.i % 2)); if (s) { c.slot.free = true; s.free = false; c.slot = s; c.set('walk'); } }
    }
    lines(c, g) {
      const s = c.state, b = c.bob, p = b || s === 'tug' ? c.tip : null, gold = c.pl.goldUntil > this.now, st = { width: gold ? 2.6 : 2, color: gold ? 0xffe27a : 0xfff6e6, alpha: .85 };
      if (b) g.moveTo(p.x, p.y).quadraticCurveTo((p.x + b.x) / 2 + (s === 'wait' ? 6 * c.dir : 0), (p.y + b.y) / 2 + (s === 'wait' ? 16 : 0), b.x, b.y - 8).stroke(st);
      else if (s === 'tug' && this.boss && this.boss.state === 'lawan') { const m = this.boss.mouth, k = (c.slot.i * 37 % 100 - 50) * 1.5, q = c.st < .5 ? 0 : 34; g.moveTo(p.x, p.y).quadraticCurveTo((p.x + m.x + k) / 2, (p.y + m.y) / 2 + q, m.x + k, m.y + (c.slot.i * 53 % 80)).stroke({ width: st.width, color: st.color, alpha: c.st < .5 ? .95 : .3 }); }
    }
    update(dt, real) {
      this.now += real; const w = this.w, H = this.hud; for (let i = 0; i < this.tasks.length; i++) if (this.tasks[i].at <= this.now) { const q = this.tasks.splice(i--, 1)[0]; q.fn(); } this.gifts.update(dt, real); this.sut.update(real); if ((this.kirimT -= real) <= 0) { this.kirimT = 5; this.setor(); }
      this.left -= real; if (this.left <= 0) this.next(); const T = this.total, pr = 1 - this.left / T;
      const sec = Math.ceil(this.left); if (sec !== this.lastSec) { this.lastSec = sec; if (sec <= 5 && sec > 0) DS.audio.play('detik'); }
      w.goal.dusk = this.phase === 'mancing' ? U.clamp((pr - .3) * .75) : this.phase === 'bos' ? .6 : 1; if (this.phase === 'mancing' && !this.boss && !this.pendingBoss) w.weather(0, pr > this.shower && pr < this.shower + .2 ? .75 : 0);
      const malam = this.kunang > this.now ? 1 : 0; w.kunang = U.to(w.kunang || 0, malam, 1.5, dt); if (malam && !this.boss) { w.goal.dusk = 1; if (!this.pendingBoss) w.weather(0, 0); if (Math.random() < dt * 9) w.fx.add({ tex: A.T.glow, add: true, tint: 0xeaff7a, x: U.rand(20, 1060), y: U.rand(DS.HZ + 120, 1500), vy: U.rand(-60, -26), sway: 26, life: U.rand(2, 3.4), s0: .18, s1: .34, a: .95 }); }
      if (this.pendingBoss > 0) { this.pendingBoss -= real; if (this.pendingBoss <= 1.6) w.weather(1, 1); if (this.pendingBoss <= 0) { this.pendingBoss = 0; if (this.phase !== 'juara') this.spawnBoss(this.forceKind); this.forceKind = null; } }
      this.mt -= dt; if (this.mt < 0) { this.mt = .4; this.manage(); }
      if (this.rainT > 0) { this.rainT -= dt; if (Math.random() < dt * 26) { const f = U.pick(DS.FISH.filter(f => f.t === 'biasa' || f.t === 'langka')), x = U.rand(30, 960), fl = U.pick([DS.HZ + 130, DS.ROWS[0].y + 66, DS.ROWS[1].y + 66, AR.bawah + 20, U.rand(AR.bawah + 60, 1880)]); w.fx.add({ tex: A.T.fish[f.id], x, y: -60, vy: U.rand(500, 700), g: 420, vx: U.rand(-40, 40), vr: U.rand(-5, 5), rot: U.rand(6), s0: U.rand(.45, .75), life: 5, hold: 1, floor: fl, end: p => { w.fx.splash(p.x, fl, .8); DS.audio.play('cebur'); } }); }
        this.rainN += dt; if (this.rainN > .16 && this.chars.length && this.phase !== 'juara') { this.rainN = 0; const c = U.pick(this.chars); if (c.state !== 'walk') { const v = this.award(c.pl, U.pick([8, 10, 12, 15, 20])); this.float('+' + v, '#aef0ff', c.x + U.rand(-14, 14), c.y - 150 * c.scale, 28, 1.1); } } }
      for (const c of this.chars.slice()) this.step(c, dt);
      const R = w.rows; R.forEach(r => r.rod.clear());
      this.lega = !this.chars.some(c => c.slot.i % 2); this.layoutPlates(); this.chars.forEach(c => { if (!c.hop) c.scale = U.to(c.scale, c.boat && c.boat.st === 'laut' ? DS.BOAT.s * (this.lega ? 1.1 : 1) : c.slot.s * (this.lega ? 1.27 : 1), 3, dt); c.update(dt); c.drawRod(c.layer.rod); this.lines(c, c.layer.rod); if (c.bob) { c.bob.s.position.set(c.bob.x, c.bob.y); c.bob.s.rotation = Math.sin(this.now * 2 + c.x) * .15; } });
      if (this.leavers) this.leavers = this.leavers.filter(s => { s.x += dt * 330; if (s.x > 1260) { s.destroy(); return false; } return true; });
      if (this.boss) { const b = this.boss; b.update(dt); if (b.state === 'lawan') { this.bossT -= real; if (this.phase === 'bos') this.bossT = this.left; if (this.bossT <= 0 && this.phase !== 'bos') this.bossLolos(); const add = this.chars.length - b.n; if (add > 0) { b.n = this.chars.length; const q = Math.round(add * 58 * (this.kuatBos || 1)); b.max += q; b.hp += q; } } if (b.gone) this.bossGone(); }
      if (this.ship) { this.ship.update(dt); if (this.ship.gone) this.ship = null; }
      if (this.pod) { this.pod.update(dt); if (this.pod.gone) { this.pod.destroy(); this.pod = null; } }
      this.floats = this.floats.filter(f => { f.t += dt; const k = f.t / f.dur; if (k >= 1) { f.s.destroy(); return false; } f.s.position.set(f.x, f.y - U.out(k) * 58); f.s.scale.set(U.back(Math.min(1, f.t * 6))); f.s.alpha = Math.min(1, (1 - k) * 3); return true; });
      this.thrown = this.thrown.filter(o => { o.t += dt / o.dur; const k = Math.min(1, o.t); if (o.tiap) o.tiap(dt); else o.s.position.set(U.lerp(o.x0, o.x1, k), U.lerp(o.y0, o.y1, k) - Math.sin(k * Math.PI) * o.h); if (o.lompat) o.s.rotation = o.lompat * (k - .5) * 1.9; if (k >= 1) { o.s.destroy(); o.end && o.end(o); return false; } return true; });
      this.keeper.update(dt); if (this.keeper.bub) this.keeper.bub.position.set(Math.max(AR.kiri + this.keeper.bub.texture.width / 2, this.keeper.x + 40), this.keeper.y - 62);
      this.tipT -= dt; if (this.tipT < 0 && this.phase !== 'juara') { const tips = this.boss && this.boss.state === 'lawan' ? ['Ketik *TARIK* untuk lawan bos!', 'Kail emas bikin tarikan *2x lipat*!'] : ['Ketik *PANCING*, yuk ikut!', 'Ada ikan *legendaris* lho di sini', 'Tap layar terus, nanti *hujan ikan*!', 'Hujan? Ikan langka lagi naik!', 'Follow dapat *topi kapten*!']; this.keeper.say(tips[this.tipI++ % tips.length]); this.tipT = this.chars.length < 4 ? 7 : 13; }
      this.ht -= dt; if (this.ht < 0) { this.ht = .25; H.refresh(this); }
      DS.audio.update(w, this.boss && this.boss.state !== 'mati' ? this.boss : null);
    }
    command(cmd, val) {
      if (cmd === 'lanjut') this.next(); else if (cmd === 'bos') { if (this.phase === 'juara') this.hud.toastText('bos', 'Bos bisa dipanggil saat fase memancing atau badai'); else if (!this.boss) { this.forceKind = val || null; this.pendingBoss = .5; } } else if (cmd === 'hujanikan') this.fishRain(null); else if (cmd === 'kejutan') { if (this.phase !== 'juara') this.sut.kejutan(val); } else if (cmd === 'capai') this.capai(val, DS.cfg[{ like: 'targetLike', share: 'targetShare', follow: 'targetFollow' }[val]] || 0);
      else if (cmd === 'volume' && val && DS.audio.v[val.k] !== undefined) DS.audio.volume(val.k, U.clamp(+val.v || 0)); else if (cmd === 'bosmenang') { if (this.boss) this.bossLolos(); } else if (cmd === 'boskalah') { if (this.boss) this.damage(this.chars[0] ? this.chars[0].pl : { dmg: 0, pts: 0, x2Until: 0, goldUntil: 0 }, this.boss.hp + 1, 1); } else if (cmd === 'ulang') { this.players.forEach(p => { p.pts = 0; }); if (this.boss) { this.boss.hp = 1; this.boss.leave(); } this.round = 0; this.setPhase('mancing'); }
    }
  }
  DS.Game = Game;
})();
