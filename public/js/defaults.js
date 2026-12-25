/* Pengaturan bawaan. Nilai di config.json menimpa nilai di sini. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else (root.DS = root.DS || {}).defaults = f(); })(typeof self !== 'undefined' ? self : this, function () {
  return {
    port: 3000,
    tikfinityUrl: 'ws://localhost:21213/',
    faseMancingDetik: 180, faseBosDetik: 60, fasePodiumDetik: 60,
    jedaPancingDetik: 30, jedaTarikDetik: 1.5, maksPemancing: 30, giliranDetik: 75, kekuatanBos: 1,
    likeUntukHujanIkan: 300,
    tingkatGift: [1, 10, 100, 500, 1000, 10000], durasiGift: [2, 4, 6, 8, 11, 15], giftKhusus: {},
    volumeMusik: 0.45, volumeEfek: 0.8, volumeSuasana: 0.5, balonKomentar: true, modeLive: false, mutu: 'otomatis', fpsMaks: 60,
    urutanBos: ['gurita', 'hiu', 'naga'],
    /* fitur pintar: masing-masing bisa dimatikan di sini atau di panel */
    host: true, hostSuara: 'F1', volumeHost: 0.9,
    sutradara: true, ingatan: true,
    targetBersama: true, targetLike: 5000, targetShare: 20, targetFollow: 30,
    penjaga: false, ntfyServer: 'https://ntfy.sh', ntfyTopik: '',
    domainLokal: 'dermaga.local', siaranTinggi: 1280, siaranFps: 30, siaranMbps: 10
  };
});
