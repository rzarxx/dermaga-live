/* TikFinity tiruan untuk uji coba tanpa LIVE. Jalankan: npm run tiruan  (TikFinity asli harus ditutup) */
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 21213 });
const N = ['Rina Laut', 'budi_mancing', 'Siti Aminah', 'Kang Dedi', 'agus.nelayan', 'Dewi', 'Mas Joko', 'Putri Senja', 'Bayu', 'Nurul', 'Ujang', 'Teh Lilis', 'Raka', 'Fajar99', 'Intan', 'Hendra', 'Yusuf', 'Maya', 'Tono', 'Wulan', 'Gilang', 'Sari', 'Eko', 'Laras', 'Dimas', 'Ayu', 'Rizky', 'Nanda', 'Pak RT', 'Bu Tini', 'Zahra', 'Iqbal', 'Cici', 'Bagas', 'Mega'];
const send = (event, data) => wss.clients.forEach(c => c.send(JSON.stringify({ event, data })));
const JML = Number(process.argv[2]) || 100, JEDA = Number(process.argv[3]) || 110;   // node test/tikfinity-tiruan.js [jumlah penonton] [jeda ms]
const who = () => { const i = Math.floor(Math.random() * JML); return { uniqueId: 'penonton' + i, nickname: N[i % N.length] + (i < N.length ? '' : ' ' + (1 + Math.floor(i / N.length))), userId: String(9000 + i), profilePictureUrl: '' }; };
const G = [['Rose', 1, 1], ['Finger Heart', 5, 1], ['Doughnut', 30, 1], ['Cap', 99, 1], ['Confetti', 100, 0], ['Money Gun', 500, 0], ['Galaxy', 1000, 0], ['Lion', 29999, 0]];
setInterval(() => {
  const r = Math.random(), u = who();
  if (r < .5) send('chat', { ...u, comment: Math.random() < .6 ? 'pancing' : 'tarik' });
  else if (r < .57) send('chat', { ...u, comment: ['semangat semua', 'wah keren', 'bosnya mana', 'halo bang'][Math.floor(Math.random() * 4)] });
  else if (r < .85) send('like', { ...u, likeCount: 15 });
  else if (r < .9) send('follow', u);
  else if (r < .925) send('share', u);
  else if (r < .955) {
    const g = G[Math.floor(Math.pow(Math.random(), 3) * G.length)], d = { ...u, giftId: g[1] + 5000, giftName: g[0], diamondCount: g[1], giftType: g[2] };
    if (!g[2]) return send('gift', { ...d, repeatCount: 1, repeatEnd: true });
    const n = 1 + Math.floor(Math.random() * 6), gid = String(Date.now()); let i = 0;
    const t = setInterval(() => { i++; send('gift', { ...d, groupId: gid, repeatCount: Math.min(i, n), repeatEnd: i > n }); if (i > n) clearInterval(t); }, 250);
  }
}, JEDA);
console.log(`TikFinity tiruan: ${JML} penonton di ws://localhost:21213/`);
