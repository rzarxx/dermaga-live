/* Pemancar (mode server): merekam halaman game ini beserta suaranya, lalu mengirimnya ke PC lewat WebRTC.
   Aktif hanya bila dibuka dengan ?pancar=1 oleh siaran.js. */
(function () {
  const DS = window.DS; if (new URLSearchParams(location.search).get('pancar') !== '1') return;
  const P = DS.pancar = { status: 'siap', galat: '', orang: new Map() }; let arus, ws;
  P.mulai = async () => {
    if (P.status !== 'siap' || !DS.ready) return P.status; P.status = 'membuka';
    try {
      const c = DS.cfg; arus = await navigator.mediaDevices.getDisplayMedia({ preferCurrentTab: true, selfBrowserSurface: 'include', video: { width: { ideal: Math.round(c.siaranTinggi * 9 / 32) * 2 }, height: { ideal: c.siaranTinggi }, frameRate: { ideal: c.siaranFps, max: c.siaranFps } }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const v = arus.getVideoTracks()[0]; v.contentHint = 'motion'; v.onended = () => location.reload(); DS.audio.resume(); sambung(); P.status = 'memancar';
    } catch (e) { P.galat = String(e); P.status = 'siap'; }
    return P.status;
  };
  P.info = async () => { const o = { status: P.status, galat: P.galat, gpu: DS.perf && DS.perf.gpuNama, lunak: DS.perf && DS.perf.lunak, game: DS.perf && DS.perf.teks, orang: P.orang.size, rekam: arus ? (s => s.width + 'x' + s.height)(arus.getVideoTracks()[0].getSettings()) : '', halaman: innerWidth + 'x' + innerHeight, audio: arus ? arus.getAudioTracks().length : 0 }; for (const pc of P.orang.values()) (await pc.getStats()).forEach(s => { if (s.type === 'outbound-rtp' && s.kind === 'video') { o.kirim = (s.framesPerSecond || 0) + ' fps ' + s.frameWidth + 'x' + s.frameHeight + ' ' + s.encoderImplementation + ' batas:' + s.qualityLimitationReason; } }); return o; };
  const kirim = o => ws && ws.readyState === 1 && ws.send(JSON.stringify(o));
  function tutup(id) { const pc = P.orang.get(id); if (pc) { pc.close(); P.orang.delete(id); } }
  async function baru(id) {
    tutup(id); const pc = new RTCPeerConnection(); P.orang.set(id, pc); pc.antre = [];
    arus.getTracks().forEach(t => { const s = pc.addTrack(t, arus); if (t.kind === 'video') { const p = s.getParameters(); p.degradationPreference = 'maintain-resolution'; if (!p.encodings || !p.encodings.length) p.encodings = [{}]; p.encodings[0].maxBitrate = DS.cfg.siaranMbps * 1e6; p.encodings[0].maxFramerate = DS.cfg.siaranFps; s.setParameters(p).catch(() => {}); } });
    // H.264 didahulukan karena hampir semua PC punya pemutar perangkat kerasnya
    const tv = pc.getTransceivers().find(t => t.sender.track && t.sender.track.kind === 'video'), k = RTCRtpSender.getCapabilities('video').codecs; if (tv && tv.setCodecPreferences) { const h = k.filter(c => /h264/i.test(c.mimeType)); tv.setCodecPreferences([...h, ...k.filter(c => !h.includes(c))]); }
    pc.onicecandidate = e => e.candidate && kirim({ kind: 'sinyal', ke: id, data: { ice: e.candidate } }); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') tutup(id); };
    await pc.setLocalDescription(await pc.createOffer()); kirim({ kind: 'sinyal', ke: id, data: { sdp: pc.localDescription } });
  }
  async function sinyal(id, d) {
    const pc = P.orang.get(id); if (!pc || !d) return;
    if (d.sdp) { let s = d.sdp.sdp; const m = Math.round(DS.cfg.siaranMbps * 1000); s = s.replace(/(a=fmtp:\d+ (?!.*(apt|minptime)=)[^\r\n]*)/g, `$1;x-google-start-bitrate=${Math.round(m * .6)};x-google-max-bitrate=${m}`); await pc.setRemoteDescription({ type: d.sdp.type, sdp: s }); for (const i of pc.antre.splice(0)) await pc.addIceCandidate(i).catch(() => {}); }
    else if (d.ice) { if (pc.remoteDescription) await pc.addIceCandidate(d.ice).catch(() => {}); else pc.antre.push(d.ice); }
  }
  function sambung() { ws = new WebSocket('ws://' + location.host + '/ws?peran=pancar'); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.kind === 'baru') baru(m.id).catch(e => { P.galat = String(e); }); else if (m.kind === 'pergi') tutup(m.id); else if (m.kind === 'sinyal') sinyal(m.dari, m.data).catch(e => { P.galat = String(e); }); }; ws.onclose = () => { [...P.orang.keys()].forEach(tutup); setTimeout(sambung, 1500); }; }
})();
