# Satu klik: memasang yang kurang, menyalakan game, TikFinity, dan LIVE Studio, lalu menyiapkan alamatnya.
# Node.js diunduh dari nodejs.org ke folder game ini saja (tanpa izin administrator) dan dicek sidik jarinya.
param([string]$SumberNode = 'https://nodejs.org/dist/latest-v22.x/', [string[]]$Menu = @(), [int]$Tunggu = 900, [switch]$Uji)
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }
$akar = $PSScriptRoot; $port = 3000; $domain = 'dermaga.local'
try { $c = Get-Content (Join-Path $akar 'config.json') -Raw | ConvertFrom-Json; if ($c.port) { $port = $c.port }; if ($c.domainLokal) { $domain = ([string]$c.domainLokal).ToLower() } } catch { Write-Host '  config.json tidak terbaca, memakai pengaturan bawaan.' -ForegroundColor Yellow }
if (-not $Menu.Count) { $Menu = @("$env:APPDATA\Microsoft\Windows\Start Menu\Programs", "$env:ProgramData\Microsoft\Windows\Start Menu\Programs", [Environment]::GetFolderPath('Desktop'), "$env:PUBLIC\Desktop") }

function Judul($t) { Write-Host ''; Write-Host "  $t" -ForegroundColor Cyan }
function Beres($t) { Write-Host "    OK  $t" -ForegroundColor Green }
function Buka([string]$apa) { if ($Uji) { Write-Host "    [uji] buka $apa" } else { Start-Process $apa } }
function Coba([string]$alamat) {
  try {
    $r = [Net.HttpWebRequest]::Create($alamat); $r.Proxy = $null; $r.Timeout = 5000; $r.ReadWriteTimeout = 5000
    $s = $r.GetResponse(); $b = New-Object IO.StreamReader($s.GetResponseStream()); $isi = $b.ReadToEnd(); $b.Close(); $s.Close()
    if ($isi -match 'Dermaga Senja') { return 'ok' } else { return 'lain' }
  } catch {
    $e = $_.Exception; while ($e) { if ($e -is [Net.WebException] -and $e.Response) { return 'lain' }; $e = $e.InnerException }
    return 'mati'
  }
}
function Selesai([string]$pesan) { Write-Host ''; Write-Host "  BERHENTI: $pesan" -ForegroundColor Yellow; exit 1 }

# ---------- 1. Node.js ----------
Judul '[1/5] Node.js'
$node = Join-Path $akar 'node\node.exe'
if (Test-Path $node) { Beres 'sudah ada di folder game' }
else {
  $ada = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1; $versi = 0
  if ($ada) { try { $versi = [int]((& $ada.Source --version) -replace '^v(\d+).*$', '$1') } catch { } }
  if ($versi -ge 18) { $node = $ada.Source; Beres "sudah terpasang (versi $versi)" }
  else {
    Write-Host '    Mengunduh Node.js dari nodejs.org, sekitar 35 MB. Hanya sekali.'
    $zip = Join-Path ([IO.Path]::GetTempPath()) 'dermaga-node.zip'
    try {
      $teks = (New-Object Net.WebClient).DownloadString($SumberNode + 'SHASUMS256.txt')
      if ($teks -notmatch '(?m)^([0-9a-f]{64})\s+(node-v[\d.]+-win-x64\.zip)\s*$') { throw 'daftar berkas Node.js tidak dikenali' }
      $sidik = $Matches[1]; $nama = $Matches[2]
      Invoke-WebRequest ($SumberNode + $nama) -OutFile $zip -UseBasicParsing
      if ((Get-FileHash $zip -Algorithm SHA256).Hash.ToLower() -ne $sidik) { throw 'berkas yang diunduh rusak atau berubah, tidak dipakai' }
      Add-Type -AssemblyName System.IO.Compression.FileSystem
      New-Item -ItemType Directory -Force (Join-Path $akar 'node') | Out-Null
      $z = [IO.Compression.ZipFile]::OpenRead($zip)
      try { foreach ($e in $z.Entries) { if ($e.FullName -match '^[^/]+/(node\.exe|LICENSE)$') { [IO.Compression.ZipFileExtensions]::ExtractToFile($e, (Join-Path (Join-Path $akar 'node') $e.Name), $true) } } } finally { $z.Dispose() }
      if (-not (Test-Path $node)) { throw 'node.exe tidak ada di dalam unduhan' }
      Beres "$nama terpasang di folder game"
    } catch { Remove-Item (Join-Path $akar 'node') -Recurse -Force -ErrorAction SilentlyContinue; Selesai "Node.js gagal diunduh ($($_.Exception.Message)). Cek internet lalu ulangi, atau pasang sendiri dari https://nodejs.org" }
    finally { Remove-Item $zip -Force -ErrorAction SilentlyContinue }
  }
}
& $node (Join-Path $akar 'pasang.js')
if ($LASTEXITCODE -ne 0) { Selesai 'Pustaka game belum terpasang. Cek internet, lalu jalankan lagi.' }

# ---------- 2. Server game ----------
Judul '[2/5] Server game'
$h = Coba "http://127.0.0.1:$port/"
if ($h -eq 'lain') { Selesai "Port $port dipakai program lain. Tutup program itu, atau ganti angka port di config.json." }
if ($h -eq 'ok') { Beres 'sudah menyala' }
else {
  if ($Uji) { Start-Process -FilePath $node -ArgumentList 'jalankan.js' -WorkingDirectory $akar -RedirectStandardOutput ([IO.Path]::GetTempFileName()) }
  else { Start-Process -FilePath $env:ComSpec -ArgumentList "/c `"title Dermaga Senja - SERVER, jangan ditutup & `"$node`" jalankan.js || pause`"" -WorkingDirectory $akar -WindowStyle Minimized }
  for ($i = 0; $i -lt 40 -and $h -ne 'ok'; $i++) { Start-Sleep -Milliseconds 500; $h = Coba "http://127.0.0.1:$port/" }
  if ($h -ne 'ok') { Selesai 'Server game tidak menyala. Lihat pesan di jendela "Dermaga Senja - SERVER" di taskbar.' }
  Beres 'menyala, jendelanya ada di taskbar. Jangan ditutup selama LIVE.'
}
if (-not (Test-Path (Join-Path $akar 'suara-model/onnx/vector_estimator.onnx'))) {
  Write-Host '    Suara Bu Senja (sekitar 400 MB) sedang diunduh di belakang layar. Hanya sekali.'
  Write-Host '    Untuk LIVE pertama, tunggu sampai panel menulis "Suara siap". Tanpa suara pun game tetap jalan.'
}

# ---------- 3 dan 4. Aplikasi ----------
$script:kurang = @()
function Cari([string]$pola) { foreach ($d in $Menu) { if ($d -and (Test-Path $d)) { $l = Get-ChildItem $d -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue | Where-Object { $_.BaseName -match $pola -and $_.BaseName -notmatch 'uninstall|hapus' } | Select-Object -First 1; if ($l) { return $l.FullName } } }; return '' }
function Aplikasi([string]$nama, [string]$pola, [string]$proses, [string]$unduh) {
  if (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -match $proses }) { Beres "$nama sudah terbuka"; return }
  $l = Cari $pola
  if (-not $l) {
    Write-Host "    $nama belum terpasang. Halaman unduh resminya dibuka di browser." -ForegroundColor Yellow
    Write-Host "      $unduh"
    Write-Host '    Unduh dan pasang. Skrip ini menunggu, lalu lanjut sendiri. Tekan L untuk melewati.'
    Buka $unduh
    $batas = (Get-Date).AddSeconds($Tunggu)
    while (-not $l -and (Get-Date) -lt $batas) {
      Start-Sleep -Seconds 2; $l = Cari $pola
      try { if ([Console]::KeyAvailable -and [Console]::ReadKey($true).Key -eq 'L') { break } } catch { }
    }
    if (-not $l) { Write-Host "    $nama dilewati. Jalankan berkas ini lagi setelah terpasang." -ForegroundColor Yellow; $script:kurang += $nama; return }
    Start-Sleep -Seconds 2
    if (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -match $proses }) { Beres "$nama terpasang dan terbuka"; return }
  }
  Buka $l; Beres "$nama dibuka"
}
Judul '[3/5] TikFinity Desktop'
Aplikasi 'TikFinity' 'tikfinity' 'tikfinity' 'https://tikfinity.zerody.one/app/'
Judul '[4/5] TikTok LIVE Studio'
Aplikasi 'TikTok LIVE Studio' 'live ?studio' 'live ?studio' 'https://www.tiktok.com/studio/download'

# ---------- 5. Alamat, panel, dan pintasan ----------
Judul '[5/5] Alamat dan panel'
$alamat = ''
foreach ($n in @('dermaga.localtest.me', 'dermaga.lvh.me', '127-0-0-1.nip.io', $domain)) {
  try { $t = [Net.Dns]::GetHostAddresses($n) | Where-Object { $_.IPAddressToString -eq '127.0.0.1' } } catch { $t = $null }
  if ($t -and (Coba "http://${n}:$port/") -eq 'ok') { $alamat = "http://${n}:$port/"; break }
}
Buka "http://localhost:$port/panel"; Beres 'panel dibuka di browser'
if (-not $Uji) {
  try {
    $p = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Dermaga Senja.lnk'
    if (-not (Test-Path $p)) { $s = (New-Object -ComObject WScript.Shell).CreateShortcut($p); $s.TargetPath = Join-Path $akar 'MULAI-SEMUA.bat'; $s.WorkingDirectory = $akar; $s.Save(); Beres 'pintasan "Dermaga Senja" dibuat di Desktop' }
  } catch { }
}
Write-Host ''
if ($script:kurang.Count) { Write-Host "  GAME MENYALA, tetapi belum terpasang: $($script:kurang -join ' dan ')" -ForegroundColor Yellow } else { Write-Host '  SEMUA SIAP' -ForegroundColor Green }
Write-Host ''
if ($alamat) {
  Write-Host '  Sekali saja, saat pertama kali: di LIVE Studio pilih Add source, Link, lalu isi'
  Write-Host ''
  Write-Host "      Alamat            : $alamat" -ForegroundColor Green
  Write-Host '      Custom resolution : W 1080, H 1920' -ForegroundColor Green
  Write-Host '      lalu tekan Fit to screen'
  Write-Host ''
  try { Set-Clipboard $alamat; Write-Host '  Alamatnya sudah disalin, tinggal Ctrl+V. Berikutnya scene itu tersimpan.' } catch { }
} else { Write-Host '  Alamat berbentuk domain diblokir jaringan ini. Jalankan siapkan-live-studio.bat untuk cara lain.' -ForegroundColor Yellow }
Write-Host '  Saat mulai siaran, tekan "Nyalakan mode LIVE" dua kali di panel.'
