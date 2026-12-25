/* Papan informasi di atas kanvas */
(function () {
  const DS = window.DS, U = DS.U, $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const ico = n => `<svg class="ico"><use href="#i-${n}"/></svg>`;
  const K = n => n.toLocaleString('id-ID');
  const ways = () => { const g = DS.cfg.tingkatGift, W = [['hati', 'Tap layar', 'isi umpan jadi hujan ikan'], ['topi', 'Follow', 'dapat topi kapten'], ['perahu', 'Share', 'naik perahu, poin x2']], G = [['kail', 'kail emas'], ['ikan', 'ikan emas berlompatan'], ['jaring', 'jaring untuk semua'], ['kapal', 'kapal megah dan bos'], ['paus', 'paus bintang'], ['naga', 'naga laut layar penuh']].map((q, i) => [q[0], `Gift ${K(g[i])}${i ? '+' : ''} koin`, q[1]]); const o = []; G.forEach((q, i) => { o.push(q); if (i % 2 === 0) o.push(W[i / 2]); }); return o; };
  class Hud {
    constructor() { this.esc = esc; this.wi = 0; this.toasts = []; this.combos = new Map(); this.bannerQ = []; this.way(); setInterval(() => this.way(), 3400); this.lead = null; }
    way() { const V = this.V || (this.V = ways()), w = V[this.wi++ % V.length], e = $('#way'); e.innerHTML = `${ico(w[0])}<span><b>${w[1]}</b> ${w[2]}</span>`; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
    phase(g) {
      const p = g.phase; document.body.dataset.fase = p; document.querySelectorAll('#seg i').forEach((e, i) => { const k = ['mancing', 'bos', 'juara'].indexOf(p); e.className = i < k ? 'done' : i === k ? 'now' : ''; e.style.flexGrow = g.sut.durasi(['mancing', 'bos', 'juara'][i]); }); this.how(g);
      if (p === 'juara') { const r = g.result, h = r.hero; $('#ptitle').innerHTML = r.top.length ? `<b>Juara Ronde ${g.round}</b>${h ? `<span>Pahlawan Kapal: ${esc(h.pl.name)}<small>${h.why}</small></span>` : ''}` : '<b>Belum ada juara</b><span>Ketik PANCING di ronde berikutnya</span>'; }
    }
    how(g) { const b = !!g.boss, j = g.phase === 'juara', k = b ? 'b' : j ? 'j' : 'm'; const nm = b ? { mati: 'Bos kalah!', kabur: 'Bos kabur!', pergi: 'Bos kabur!' }[g.boss.state] || 'Bos datang, lawan!' : { mancing: 'Waktunya memancing', bos: g.calm ? 'Laut tenang, poin x2' : 'Badai datang!', juara: 'Para juara' }[g.phase]; if (nm !== this.nm) $('#pname').textContent = this.nm = nm; if (k === this.hk) return; this.hk = k; document.body.classList.toggle('adabos', b); $('#cmd').innerHTML = b ? 'Ketik <em>TARIK</em> lawan bos' : 'Ketik <em>PANCING</em> untuk ikut'; }
    refresh(g) {
      const s = Math.max(0, Math.ceil(g.left)); $('#time').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); $('#time').classList.toggle('low', s <= 10); const now = $('#seg .now'); if (now) now.style.setProperty('--k', (1 - g.left / g.total) * 100 + '%');
      $('#info').innerHTML = `Ronde ${g.round} <u></u> ${g.chars.length}/${g.slots.length} pemancing${g.queue.length ? ` <u></u> <b>${g.queue.length} antre</b>` : ''}`; this.how(g);
      const L = g.top().slice(0, 5), key = L.map(p => p.id + p.pts + p.name).join('|'); if (key !== this.lead) { this.lead = key; const old = this.order || []; this.order = L.map(p => p.id); $('#lead ol').innerHTML = L.length ? L.map((p, i) => `<li class="${old.length && old.indexOf(p.id) !== i && (old.indexOf(p.id) > i || old.indexOf(p.id) < 0) ? 'naik' : ''}"><i>${i + 1}</i>${this.av(p)}<span>${esc(p.name)}</span><b>${U.fmt(p.pts)}</b></li>`).join('') : '<li class="kosong">Jadilah yang pertama!</li>'; }
      this.targetBaris(); if (this.aiT && performance.now() > this.aiT) { this.aiT = 0; $('#ai').hidden = true; }
      const aq = g.gifts.antre; if (aq !== this.aq) { this.aq = aq; $('#antreGift').textContent = aq ? `${aq} efek gift menunggu giliran` : ''; }
      const k = U.clamp(g.likes / g.goal); $('#bait i').style.width = k * 100 + '%'; $('#bait b').textContent = `${U.fmt(g.likes)} / ${U.fmt(g.goal)}`; $('#bait').classList.toggle('hampir', k > .85);
      if (g.boss) { const q = g.boss.hp / g.boss.max; $('#boss i').style.width = q * 100 + '%'; $('#boss s').style.width = q * 100 + '%'; $('#boss b').textContent = `${U.fmt(g.boss.hp)} / ${U.fmt(g.boss.max)}`; const z = Math.max(0, Math.ceil(g.bossT)); $('#btime').textContent = /lawan|naik/.test(g.boss.state) ? '0:' + String(Math.min(59, z)).padStart(2, '0') : ''; $('#btime').classList.toggle('low', z <= 10); }
      const t = performance.now(); if (this.ban && t > this.ban) { this.ban = 0; $('#banner').className = ''; } if (!this.ban && this.bannerQ.length && t > (this.gap || 0)) this.showBanner(this.bannerQ.shift());
      this.toasts = this.toasts.filter(o => { if (t > o.t) { o.e.classList.add('pergi'); setTimeout(() => o.e.remove(), 350); return false; } return true; }); for (const [k2, o] of this.combos) if (t > o.t) { o.e.remove(); this.combos.delete(k2); }
    }
    /* target bersama bergantian: like, share, follow */
    targetBaris() {
      const e = $('#target'), L = DS.cfg.targetBersama && this.tg || []; if (e.hidden !== !L.length) { e.hidden = !L.length; document.body.classList.toggle('bertarget', !!L.length); } if (!L.length) return; const o = L[Math.floor(performance.now() / 6000) % L.length], key = o.j + o.n + '/' + o.b; if (key === this.tk) return; this.tk = key; const k = U.clamp((o.n - o.a) / Math.max(1, o.b - o.a));
      e.querySelector('i').style.width = k * 100 + '%'; e.querySelector('span').innerHTML = `${ico({ like: 'hati', share: 'perahu', follow: 'topi' }[o.j])} ${U.fmt(o.n)}/${U.fmt(o.b)} ${o.j}: <b>${o.h}</b>`;
    }
    suaraAI(detik) { $('#ai').hidden = false; this.aiT = performance.now() + detik * 1000 + 900; }
    av(p) { const L = DS.lookFor(p.id, p.name), src = p.avatar ? (p.avatar.startsWith('data:') ? p.avatar : DS.net.server ? '/avatar?u=' + encodeURIComponent(p.avatar) : p.avatar) : ''; return `<em class="av" style="--c:${L.top}">${esc((Array.from(p.name)[0] || '?').toUpperCase())}${src ? `<img src="${esc(src)}" alt="" onerror="this.remove()">` : ''}</em>`; }
    toast(icon, p, html, cls = '') { this.push(`${this.av(p)}<span><b class="nm">${esc(p.name)}</b> ${html}</span>${ico(icon)}`, cls); }
    toastText(icon, html) { this.push(`<span>${html}</span>${ico(icon)}`, ''); }
    push(html, cls) { const e = document.createElement('div'); e.className = 'toast ' + cls; e.innerHTML = html; $('#toasts').prepend(e); this.toasts.unshift({ e, t: performance.now() + (cls === 'legendaris' ? 6500 : 4600) }); while (this.toasts.length > (DS.game && DS.game.boss ? 1 : 3)) { const o = this.toasts.pop(); o.e.remove(); } }
    combo(p, gift, n) { let o = this.combos.get(p.id); if (!o) { const e = document.createElement('div'); e.className = 'toast combo'; $('#toasts').prepend(e); o = { e }; this.combos.set(p.id, o); } o.t = performance.now() + 9500; o.e.innerHTML = `${this.av(p)}<span><b class="nm">${esc(p.name)}</b> ${esc(gift)}</span><b class="x">x${n}</b>`; }
    comboEnd(p) { const o = this.combos.get(p.id); if (o) { o.e.remove(); this.combos.delete(p.id); } }
    liked() { const b = $('#bait'); b.classList.remove('deg'); void b.offsetWidth; b.classList.add('deg'); }
    podium(on) { document.body.classList.toggle('podium', on); }
    boss(b) { $('#boss').classList.toggle('on', !!b); $('#boss').classList.toggle('marah', !!b && b.marah); if (b) $('#boss span').textContent = b.name + (b.marah ? ' mengamuk!' : ''); }
    banner(o) { if (o.big || o.kind === 'bos' || o.kind === 'menang' || o.kind === 'lolos') { this.bannerQ = this.bannerQ.filter(q => q.big); this.showBanner(o, true); } else if (this.ban) { if (this.bannerQ.length < 3) this.bannerQ.push(o); } else this.showBanner(o); }
    showBanner(o, force) { if (force && this.cur && this.cur.big && this.ban && !o.big) { this.bannerQ.unshift(o); return; } this.cur = o; const e = $('#banner'); e.className = ''; e.innerHTML = `${o.pl ? this.av(o.pl) : ''}<div><h2>${o.title}</h2>${o.name ? `<h3>${esc(o.name)}</h3>` : ''}${o.sub ? `<p>${o.sub}</p>` : ''}</div>`; void e.offsetWidth; e.className = 'on ' + o.kind + (o.big ? ' big' : ''); this.ban = performance.now() + o.dur * 1000; this.gap = this.ban + 350; if (o.name) { const h = e.querySelector('h3'); let s = o.big ? 74 : 48; h.style.fontSize = s + 'px'; while (h.scrollWidth > h.clientWidth && s > 26) h.style.fontSize = (s -= 3) + 'px'; } }
  }
  DS.Hud = Hud;
})();
