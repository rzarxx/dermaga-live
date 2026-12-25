/* Jalur data: normalisasi event TikFinity, filter kata kasar, penggabung gift beruntun.
   Dipakai bersama oleh server (Node) dan browser (mode tanpa server). */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else (root.DS = root.DS || {}).pipeline = f(); })(typeof self !== 'undefined' ? self : this, function () {

  /* ---------- filter kata kasar ---------- */
  const WHOLE = 'anjing anjir anjrit anjay asu asw bangsat bgst bajingan babi bacot bego goblok goblog gblk tolol tlol idiot kampret kampang kontol kntl kontl memek mmk meki ngentot ngentod entot ngewe ewe jancok jancuk jncok cok cuk dancok pantek pukimak pukima puki pepek ppk tempek itil jembut titit peler pler tetek toket bokep bugil coli colmek sange sangean lonte lont perek pelacur jablay bencong banci bencis setan iblis keparat brengsek sialan monyet kunyuk tai taik taek kimak kimek telaso sundal bangke modar ndasmu matamu cocot goblik bloon bangsad ajg anjg njing njir jing bitch bastard asshole ass shit bullshit fuck fucker fucking fck fuk wtf stfu dick cock pussy cunt whore slut nigga nigger faggot fag porn porno sex seks rape judol'.split(' ');
  const PART = 'kontol ngentot ngentod jancok jancuk bangsat pukimak goblok bajingan jembut colmek pantek fuck nigger nigga bokep'.split(' ');
  const ALLOW = new Set('asuransi asuh basuki memekar memekarkan bass class pass glass kelas cocok cock-a-doodle rapel setanding'.split(' '));
  const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '6': 'g', '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '!': 'i', '|': 'i', '+': 't' };
  const SUFFIX = /(nya|lah|mu|ku|lu|lo|kau|an|banget|bgt)$/;

  const fold = s => s.normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g, '').toLowerCase();
  const deleet = s => fold(s).replace(/[013456789@$!|+]/g, c => LEET[c]).replace(/[^a-z]/g, '');
  const squeeze = s => s.replace(/(.)\1+/g, '$1');

  function makeFilter(extraText) {
    const whole = new Set(WHOLE.map(squeeze)), part = PART.map(squeeze), allow = new Set(ALLOW);
    String(extraText || '').split(/\r?\n/).forEach(l => {
      l = l.trim(); if (!l || l[0] === '#') return;
      if (l[0] === '+') allow.add(fold(l.slice(1)));
      else if (/^\*.+\*$/.test(l)) part.push(squeeze(deleet(l)));
      else whole.add(squeeze(deleet(l)));
    });
    const isBad = tok => {
      const plain = fold(tok).replace(/[^a-z0-9]/g, '');
      if (!plain || allow.has(plain)) return false;
      // angka murni bukan kata
      if (/^\d+$/.test(plain)) return false;
      const w = squeeze(deleet(tok)); if (!w) return false;
      if (whole.has(w)) return true;
      const r = w.replace(SUFFIX, ''); if (r.length >= 3 && r !== w && whole.has(r)) return true;
      return part.some(p => w.includes(p));
    };
    function clean(text) {
      let out = String(text || '').replace(/\S+/g, t => {
        // tanda baca di tepi dibiarkan, isi disensor
        if (isBad(t)) return '***';
        // "kata.kata" atau "kata-kata"
        if (/[-_.,/]/.test(t)) return t.replace(/[^-_.,/]+/g, u => isBad(u) ? '***' : u);
        return t;
      });
      // huruf dieja: "a n j i n g"
      out = out.replace(/(?:(?:^|\s)[^\s](?=\s|$)){3,}/g, m => isBad(m.replace(/\s/g, '')) ? ' ***' : m);
      return out.trim();
    }
    function nameOk(name) {
      if (isBad(name)) return false;
      const bits = String(name).replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^A-Za-z\u00c0-\u024f@$!]+/);
      return !bits.some(b => b && isBad(b));
    }
    return { clean, nameOk, isBad };
  }

  /* Komentar yang aman untuk balon: tanpa tautan, nomor panjang, atau teks terlalu panjang */
  function tidy(text, max) {
    let s = String(text || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
      .replace(/(https?:\/\/|www\.)\S+/gi, '').replace(/\b\S+\.(com|id|net|org|xyz|site|link|me|io)\b\S*/gi, '')
      .replace(/(?:\+?\d[\s-]?){8,}/g, '').replace(/\s+/g, ' ').trim();
    const a = Array.from(s); return a.length > max ? a.slice(0, max - 1).join('') + '…' : s;
  }

  /* ---------- normalisasi ---------- */
  const num = (...v) => { for (const x of v) { const n = Number(x); if (x !== undefined && x !== null && x !== '' && isFinite(n)) return n; } return 0; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  function pic(d, u) {
    const p = d.profilePictureUrl || u.profilePictureUrl || u.profilePicture || u.avatarThumb || '';
    if (typeof p === 'string') return p;
    const l = p.url || p.urls || p.urlList || p.url_list; return Array.isArray(l) ? (l[0] || '') : (typeof l === 'string' ? l : '');
  }

  function create(opts) {
    const cfg = opts.config, emit = opts.emit, now = opts.now || Date.now;
    const filter = makeFilter(opts.kataTambahan);
    const streaks = new Map(), done = new Map();
    const STREAK_TIMEOUT = 9000;

    function user(d) {
      const u = d.user || {};
      const uid = String(d.uniqueId || u.uniqueId || d.username || d.userId || u.userId || 'tamu');
      let name = tidy(d.nickname || u.nickname || uid, 18) || uid;
      if (!filter.nameOk(name)) name = filter.nameOk(uid) ? tidy(uid, 18) : 'Pemancing ' + (hash(uid) % 900 + 100);
      const avatar = pic(d, u);
      return { id: uid.toLowerCase(), name, avatar: /^(https:|data:image\/)/.test(avatar) ? avatar : '' };
    }
    function tierOf(name, total) {
      const k = cfg.giftKhusus || {};
      for (const g in k) if (g.toLowerCase() === String(name).toLowerCase() && k[g] >= 1 && k[g] <= 6) return Math.round(k[g]);
      let t = 1; cfg.tingkatGift.forEach((min, i) => { if (total >= min) t = i + 1; }); return Math.min(6, t);
    }
    function giftOut(s, count) {
      const total = s.coins * count;
      emit({ type: 'gift', user: s.user, gift: s.gift, count, coins: s.coins, total, level: tierOf(s.gift, total) });
    }
    function gift(d) {
      const g = d.gift || {}, info = d.extendedGiftInfo || d.giftDetails || {};
      const u = user(d), name = tidy(d.giftName || g.name || g.giftName || info.name || 'Gift', 24);
      const coins = Math.max(1, num(d.diamondCount, g.diamondCount, g.diamond_count, info.diamondCount, info.diamond_count, 1));
      const count = Math.max(1, num(d.repeatCount, g.repeatCount, g.repeat_count, d.comboCount, 1));
      const type = num(d.giftType, g.giftType, g.type, info.giftType, info.type, 0);
      const endRaw = d.repeatEnd !== undefined ? d.repeatEnd : g.repeatEnd !== undefined ? g.repeatEnd : g.repeat_end;
      const end = endRaw === true || endRaw === 1 || endRaw === '1' || endRaw === 'true';
      const s0 = { user: u, gift: name, coins };
      if (type !== 1) return giftOut(s0, count);           // gift tunggal, langsung dihitung
      const key = u.id + '|' + (d.giftId || g.giftId || g.id || name) + '|' + (d.groupId || '');
      const t = now();
      // akhir beruntun yang datang terlambat: hitung hanya selisihnya
      const past = done.get(key);
      if (past && !streaks.has(key)) {
        if (t - past.t < 15000 && count >= past.count && (d.groupId || past.forced)) {
          if (count > past.count && end) { giftOut(s0, count - past.count); past.count = count; }
          else if (count > past.count) streaks.set(key, { ...s0, count, base: past.count, t });
          return;
        }
        done.delete(key);
      }
      const s = streaks.get(key) || { ...s0, count: 0, base: 0, t };
      s.count = Math.max(s.count, count); s.t = t;
      if (end) finish(key, s, false);
      else { streaks.set(key, s); emit({ type: 'combo', user: u, gift: name, count: s.count }); }
    }
    function finish(key, s, forced) {
      streaks.delete(key); done.set(key, { count: s.count, t: now(), forced });
      if (s.count - s.base > 0) giftOut(s, s.count - s.base);
    }
    /* panggil berkala: menutup beruntun yang sinyal akhirnya hilang */
    function tick() {
      const t = now();
      for (const [k, s] of streaks) if (t - s.t > STREAK_TIMEOUT) finish(k, s, true);
      for (const [k, d] of done) if (t - d.t > 60000) done.delete(k);
    }

    function push(msg) {
      if (typeof msg === 'string') { try { msg = JSON.parse(msg); } catch (e) { return; } }
      if (!msg || typeof msg !== 'object') return;
      const ev = String(msg.event || msg.type || '').toLowerCase(), d = msg.data || {};
      if (ev === 'chat' || ev === 'comment') {
        const raw = String(d.comment || d.text || d.message || '');
        const low = squeeze(fold(raw));
        const cmd = /(^|[^a-z])(tarik|tarikan)([^a-z]|$)/.test(low) ? 'tarik' : /(^|[^a-z])(pancing|mancing|memancing)([^a-z]|$)/.test(low) ? 'pancing' : /^\W*(level|lvl|koleksi|gelar)( ?(ku|saya|aku))?\W*$/.test(low) ? 'level' : null;
        emit({ type: 'chat', user: user(d), cmd, text: tidy(filter.clean(tidy(raw, 80)), 42), isi: tidy(filter.clean(tidy(raw, 160)), 160) });
      } else if (ev === 'like') emit({ type: 'like', user: user(d), count: Math.max(1, Math.min(1000, num(d.likeCount, d.count, 1))), semua: num(d.totalLikeCount) });
      else if (ev === 'follow') emit({ type: 'follow', user: user(d) });
      else if (ev === 'share') emit({ type: 'share', user: user(d) });
      else if (ev === 'social') {
        const t = String(d.displayType || d.label || '').toLowerCase();
        if (t.includes('follow')) emit({ type: 'follow', user: user(d) }); else if (t.includes('share')) emit({ type: 'share', user: user(d) });
      } else if (ev === 'gift') gift(d);
      else if (ev === 'member') emit({ type: 'masuk', user: user(d) });
      else if (ev === 'streamend') emit({ type: 'selesai' });
      else if (ev === 'roomuser' || ev === 'roomuserseq') emit({ type: 'viewers', count: num(d.viewerCount) });
    }
    return { push, tick, filter };
  }
  return { create, makeFilter, tidy, hash };
});
