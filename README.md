<p align="center"><img src="docs/gambar/banner.jpg" alt="Dermaga Senja, game interaktif untuk TikTok LIVE" width="100%"></p>

<p align="center"><b>Matahari hampir tenggelam. Kail sudah siap. Laut mulai bergerak.</b><br>
Game interaktif layar tegak untuk TikTok LIVE, berlatar desa nelayan Indonesia.</p>

<p align="center">
<img alt="Node.js 18 atau lebih baru" src="https://img.shields.io/badge/Node.js-18%2B-3c873a">
<img alt="Layar 1080 x 1920" src="https://img.shields.io/badge/Layar-1080%20x%201920-ffd447">
<img alt="Lisensi MIT" src="https://img.shields.io/badge/Lisensi-MIT-e5484f">
</p>

<p align="center">
<a href="#-mulai-berlayar">Mulai</a> ·
<a href="#-pasang-di-live-studio">LIVE Studio</a> ·
<a href="#-cara-penonton-bermain">Cara bermain</a> ·
<a href="#-fitur-pintar">Fitur pintar</a> ·
<a href="#-mengatur-game">Pengaturan</a> ·
<a href="#-bila-ada-masalah">Bantuan</a>
</p>

Setiap penonton yang mengetik `pancing` naik ke dermaga sebagai karakter dengan namanya sendiri. Like menurunkan hujan ikan, share memberi perahu, dan gift memanggil kapal megah sampai naga laut. Lalu badai datang, dan semua orang harus mengetik `tarik` bersama-sama.

| Memancing | Gurita Raksasa | Hiu Badai | Naga Laut |
|:---:|:---:|:---:|:---:|
| <img src="docs/gambar/memancing.jpg" width="200" alt="Penonton memancing di dermaga saat senja"> | <img src="docs/gambar/gurita.jpg" width="200" alt="Gurita raksasa muncul di depan dermaga"> | <img src="docs/gambar/hiu.jpg" width="200" alt="Hiu melompat dari laut saat badai"> | <img src="docs/gambar/naga.jpg" width="200" alt="Naga laut menyerang dermaga"> |

## 🎣 Mulai berlayar

**Yang dibutuhkan:** Windows 10 atau 11, PC dengan kartu grafis, dan akun TikTok yang punya akses LIVE.

1. Di halaman ini tekan **Code**, lalu **Download ZIP**.
2. Klik kanan ZIP itu, **Extract All**, ke folder biasa seperti `C:\DermagaSenja`.
3. Klik dua kali **`MULAI-SEMUA.bat`**.

Berkas itu memasang Node.js dan pustaka yang kurang tanpa izin administrator, menyalakan game, membuka TikFinity dan LIVE Studio, lalu menyalin alamat game. Bila aplikasinya belum ada, halaman unduh resminya terbuka. Pemasangan pertama mengunduh sekitar 150 MB, ditambah sekitar 400 MB untuk suara Bu Senja.

Berikutnya cukup klik pintasan **Dermaga Senja** di Desktop.

<details>
<summary><b>Lewat Git, atau di Linux dan macOS</b></summary>

```bash
git clone https://github.com/rzarxx/dermaga-live.git
cd dermaga-live
npm start
```

Butuh Node.js 18 atau lebih baru. Pustaka dipasang otomatis saat pertama dijalankan. TikFinity Desktop dan LIVE Studio tetap perlu dipasang sendiri.

</details>

**Coba tanpa LIVE:** buka `http://localhost:3000/?sim=1`. Tombol simulasi memerankan penonton, gift, bos, sampai keramaian 100 orang.

## 📺 Pasang di LIVE Studio

1. Di [TikFinity Desktop](https://tikfinity.zerody.one/app/), isi username TikTok lalu tekan **Connect to TikTok LIVE**.
2. Di [TikTok LIVE Studio](https://www.tiktok.com/studio/download), pilih **Add source**, lalu **Link**.
3. Tempel `http://dermaga.localtest.me:3000/`
4. Nyalakan **Custom resolution**, isi **1080 x 1920**, lalu tekan **Fit to screen**.
5. Buka panel di `http://localhost:3000/panel` dan tekan **Nyalakan mode LIVE** dua kali.
6. Setelah selesai, tekan **Akhiri LIVE dan buat laporan** dua kali.

> [!IMPORTANT]
> Ukuran 1080 x 1920 wajib diisi. Ukuran bawaan LIVE Studio membuat gambar buram dan berpinggiran.

LIVE Studio menolak alamatnya? Jalankan `siapkan-live-studio.bat`. Memakai OBS? Tambahkan sumber **Browser** dengan alamat `http://localhost:3000/`, ukuran 1080 x 1920.

## 🌊 Cara penonton bermain

| Aksi | Yang terjadi |
|---|---|
| Ketik `pancing` | Naik ke dermaga dan memancing |
| Ketik `tarik` | Menarik bos laut |
| Ketik `level` | Menampilkan level, gelar, dan koleksi ikan |
| Like | Mengisi bar umpan sampai turun **hujan ikan** |
| Follow | Mendapat topi kapten |
| Share | Naik perahu dengan poin dua kali lipat selama 1 menit |

**Gift, dari kail emas sampai naga laut**

| Total koin | Efek |
|---:|---|
| 1 | Kail emas |
| 10 | Ikan emas berlompatan |
| 100 | Jaring untuk semua pemancing |
| 500 | Kapal megah, lalu bos |
| 1.000 | Paus bintang, semua poin dua kali lipat, lalu bos |
| 10.000 | Naga laut memenuhi layar, lalu bos |

| Kapal megah | Paus bintang | Naga laut | Bos emas |
|:---:|:---:|:---:|:---:|
| <img src="docs/gambar/kapal.jpg" width="200" alt="Kapal megah bertuliskan nama pengirim gift"> | <img src="docs/gambar/paus.jpg" width="200" alt="Paus bintang melintas di langit senja"> | <img src="docs/gambar/naga-laut.jpg" width="200" alt="Naga laut melingkari layar"> | <img src="docs/gambar/bos-emas.jpg" width="200" alt="Hiu emas dari target share"> |

Satu ronde berlangsung 5 menit: memancing, badai dan bos, lalu podium. Poin hanya untuk seru-seruan, **tanpa hadiah uang atau barang**.

## 🏮 Fitur pintar

Sakelarnya ada di panel dan boleh diubah saat LIVE.

| Fitur | Yang dilakukan |
|---|---|
| **Host bersuara** | Bu Senja menyapa penonton dan menyebut nama pengirim gift. Ia tidak pernah membacakan komentar. |
| **Sutradara otomatis** | Saat sepi, ronde memendek dan kejutan bertambah. Saat ramai, bos menguat dan antrean dipercepat. |
| **Ingat penonton** | Level, gelar, dan koleksi 13 tangkapan berlanjut di LIVE berikutnya. |
| **Target bersama** | 5.000 like membuka malam kunang-kunang, 20 share memanggil bos emas. |
| **Penjaga siaran** | HP Anda diberi tahu lewat [ntfy](https://ntfy.sh) bila TikFinity putus atau game berhenti. |
| **Laporan LIVE** | Gift, like, share, follow, dan komentar tercatat, lengkap dengan saran setelah 3 LIVE. |

| Panel | Laporan |
|:---:|:---:|
| <img src="docs/gambar/panel.png" width="260" alt="Sakelar fitur pintar di panel"> | <img src="docs/gambar/laporan.png" width="460" alt="Laporan LIVE berisi angka, saran, dan grafik (data contoh)"> |

<sub>Laporan di atas memakai data contoh.</sub>

<details>
<summary><b>Menyalakan penjaga siaran di HP</b></summary>

1. Pasang aplikasi **ntfy** dari Play Store atau App Store.
2. Nyalakan **Penjaga siaran ke HP** di panel, lalu salin topiknya.
3. Di aplikasi ntfy, tambah langganan dan isi topik itu.
4. Tekan **Kirim tes ke HP** di panel.

Yang dikirim hanya kalimat status. Jangan membagikan topiknya, karena siapa pun yang tahu bisa membaca statusnya.

</details>

<details>
<summary><b>Memakai rekaman suara sendiri</b></summary>

Simpan berkas di `public/audio/`, misalnya `musik.mp3`, `gift6.mp3`, atau `host-bos.mp3`, lalu nyalakan ulang server. Daftar namanya ada di [`BACA-SAYA.txt`](public/audio/BACA-SAYA.txt). Pastikan Anda berhak memakainya supaya LIVE tidak dibisukan.

</details>

## ⚓ Mengatur game

Ubah `config.json`, lalu nyalakan ulang server. Pilihan yang diubah di panel menimpa berkas ini.

| Nama | Arti |
|---|---|
| `tingkatGift` | Batas koin enam tingkat gift |
| `giftKhusus` | Memaksa gift tertentu ke tingkat 1 sampai 6, mis. `{ "Rose": 2 }` |
| `faseMancingDetik`, `faseBosDetik`, `fasePodiumDetik` | Lama tiap fase |
| `urutanBos` | Urutan bos. Tulis dua kali supaya lebih sering muncul |
| `kekuatanBos` | `1` normal, `0.5` lebih mudah, `2` lebih sulit |
| `likeUntukHujanIkan` | Jumlah like sampai hujan ikan |
| `targetLike`, `targetShare`, `targetFollow` | Target bersama. `0` untuk mematikan |
| `maksPemancing` | Karakter di layar, paling banyak 30 |
| `mutu`, `fpsMaks` | Mutu gambar dan batas fps |
| `port` | Ganti bila port 3000 terpakai |

Kata kasar tambahan ditulis di `kata-kasar.txt`.

<details>
<summary><b>Memakai dua komputer (PC siaran lemah)</b></summary>

Server menggambar game, lalu PC siaran hanya menerima videonya lewat jaringan lokal.

1. Di server, pasang Google Chrome dan Node.js, lalu jalankan `mulai-server.bat`. Di Linux: `sh mulai.sh --server`.
2. Jendela server menampilkan alamat video, alamat panel, dan kuncinya.
3. Di PC siaran, jalankan `siapkan-live-studio.bat` dan isi alamat IP server.
4. Bila TikFinity ada di PC siaran, jalankan juga `jembatan-tikfinity.bat`.

Server sebaiknya punya kartu grafis. Jangan membuka port 3000 ke internet, dan jangan membagikan kunci panel.

</details>

## 🛟 Bila ada masalah

| Gejala | Yang dicek |
|---|---|
| "Enter correct URL" di LIVE Studio | Jalankan `siapkan-live-studio.bat`, lalu pakai alamat yang bertanda HIDUP |
| Gambar buram atau berpinggiran | Ukuran sumber harus 1080 x 1920 |
| Gambar tersendat | Buka panel, bagian **Mutu gambar**. Bila tertulis "Akselerasi grafis MATI", nyalakan akselerasi perangkat keras |
| Titik TikFinity oranye | TikFinity terbuka, username benar, dan LIVE sudah dimulai |
| Bu Senja tidak bersuara | Lihat keterangan di bawah **Host bersuara** di panel |
| "Port 3000 sedang dipakai" | Tutup jendela server lama, atau ubah `port` |

## 🔒 Data penonton

Folder `data/` dan `catatan/` berisi nama serta ID TikTok penonton. Keduanya hanya ada di komputer Anda, tidak ikut ke GitHub, dan tidak boleh dibagikan. Tombol **Hapus semua ingatan** ada di panel.

## 🛠️ Untuk pengembang

```bash
npm test          # gift beruntun, filter kata, laporan, dan fitur pintar
npm run tiruan    # TikFinity tiruan dengan 100 penonton
```

| Bagian | Isi |
|---|---|
| `server.js`, `jalankan.js` | Server lokal, dan penjaga yang menyalakannya lagi bila berhenti |
| `public/js/` | Game dengan PixiJS: dunia, karakter, bos, gift, suara |
| `pintar/` | Host bersuara, ingatan, saran, dan penjaga siaran |
| `catatan.js`, `laporan.js` | Log aktivitas dan laporan |
| `test/` | Uji otomatis dan TikFinity tiruan |

## 📜 Lisensi

Kode game berlisensi [MIT](LICENSE). Komponen lain tercantum di [LISENSI-PIHAK-KETIGA.txt](LISENSI-PIHAK-KETIGA.txt).

Suara Bu Senja memakai [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) berlisensi OpenRAIL-M, yang mewajibkan penonton diberi tahu bahwa suaranya buatan mesin. Karena itu, tulisan **"Suara Bu Senja: AI"** jangan dihapus.

Proyek ini tidak berafiliasi dengan TikTok atau TikFinity. Aturan TikTok LIVE bisa berubah, jadi baca pedoman terbarunya sebelum siaran.

<p align="center"><i>Selamat berlayar, Kapten.</i></p>
