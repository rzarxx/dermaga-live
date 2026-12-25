# Mencari alamat game yang benar-benar hidup dan berbentuk domain, supaya diterima TikTok LIVE Studio.
# Tidak butuh izin administrator dan tidak mengubah apa pun di Windows.
param([string]$Ip = '', [switch]$TanpaTanya)
$domain = 'dermaga.local'; $port = 3000
$cfg = Join-Path $PSScriptRoot 'config.json'
if (Test-Path $cfg) { try { $c = Get-Content $cfg -Raw | ConvertFrom-Json; if ($c.domainLokal) { $domain = ([string]$c.domainLokal).ToLower() }; if ($c.port) { $port = $c.port } } catch { } }

function Coba([string]$alamat) {
  # hasil: ok, lain (ada yang menjawab tetapi bukan game ini), mati
  try {
    $r = [Net.HttpWebRequest]::Create($alamat); $r.Proxy = $null; $r.Timeout = 6000; $r.ReadWriteTimeout = 6000
    $s = $r.GetResponse(); $b = New-Object IO.StreamReader($s.GetResponseStream()); $isi = $b.ReadToEnd(); $b.Close(); $s.Close()
    if ($isi -match 'Dermaga Senja') { return 'ok' } else { return 'lain' }
  } catch {
    $e = $_.Exception; while ($e) { if ($e -is [Net.WebException] -and $e.Response) { return 'lain' }; $e = $e.InnerException }
    return 'mati'
  }
}
function Tujuan([string]$nama) { try { return (([Net.Dns]::GetHostAddresses($nama) | Where-Object { $_.AddressFamily -eq 'InterNetwork' } | Select-Object -First 1).IPAddressToString) } catch { return '' } }

Write-Host ''
Write-Host '  1. Mencari game yang sedang menyala...'
$disini = $false
if (-not $Ip) {
  $h = Coba "http://127.0.0.1:$port/"
  if ($h -eq 'ok') { $disini = $true; $Ip = '127.0.0.1'; Write-Host "     Ada di komputer ini, port $port." }
  elseif ($h -eq 'lain') { Write-Host "     Port $port di komputer ini dipakai program lain, bukan Dermaga Senja." }
  else { Write-Host "     Tidak ada di komputer ini." }
  if (-not $disini -and -not $TanpaTanya) {
    Write-Host ''
    Write-Host '     Bila game ada di server lain, ketik alamat IP server (contoh 192.168.1.20).'
    Write-Host '     Bila seharusnya di komputer ini, tekan Enter saja.'
    $Ip = (Read-Host '     Alamat IP server').Trim()
  }
  if (-not $Ip) {
    Write-Host ''
    Write-Host '  GAME BELUM MENYALA.' -ForegroundColor Yellow
    Write-Host '  Jalankan mulai.bat dulu dan jangan tutup jendela hitamnya, lalu ulangi langkah ini.'
    exit 1
  }
}
if ($Ip -notmatch '^\d{1,3}(\.\d{1,3}){3}$') { Write-Host "     Alamat IP tidak sah: $Ip. Isi angkanya saja."; exit 1 }
if ($Ip -eq '127.0.0.1') { $disini = $true }
$jalan = '/tonton'; if ($disini) { $jalan = '/' }
$langsung = "http://${Ip}:$port$jalan"; if ($disini) { $langsung = "http://localhost:$port/" }
if (-not $disini) {
  $h = Coba $langsung
  if ($h -ne 'ok') {
    Write-Host ''
    Write-Host "  SERVER TIDAK TERJANGKAU di $langsung" -ForegroundColor Yellow
    if ($Ip -like '192.168.56.*') { Write-Host '  Alamat 192.168.56.x milik VirtualBox. Pakai alamat Wi-Fi atau LAN server.' }
    Write-Host '  Cek: mulai-server.bat menyala, jaringannya sama, dan firewall server mengizinkan Node.js.'
    exit 1
  }
  Write-Host "     Server terjangkau di $Ip."
}

Write-Host ''
Write-Host '  2. Mencari alamat berbentuk domain...'
$g = $Ip.Replace('.', '-')
$nama = @("$g.nip.io", "$g.sslip.io"); if ($disini) { $nama = @('dermaga.localtest.me', 'dermaga.lvh.me', "$g.nip.io") }
$nama += $domain
$hidup = @()
foreach ($n in $nama) {
  $t = Tujuan $n; $a = "http://${n}:$port$jalan"
  if (-not $t) { Write-Host "     $n : nama tidak dikenal di komputer ini"; continue }
  if ($t -ne $Ip) { Write-Host "     $n : menuju $t, bukan $Ip"; continue }
  if ((Coba $a) -eq 'ok') { Write-Host "     $n : HIDUP" -ForegroundColor Green; $hidup += $a } else { Write-Host "     $n : tidak menjawab. Pakai folder game versi terbaru." }
}
Write-Host ''
if ($hidup.Count) {
  Write-Host '  3. Tempel di TikTok LIVE Studio, Add source, Link:'
  Write-Host ''
  foreach ($a in $hidup) { Write-Host "       $a" -ForegroundColor Green }
  Write-Host ''
  Write-Host '     WAJIB: nyalakan Custom resolution, isi W 1080 dan H 1920, lalu Fit to screen.' -ForegroundColor Yellow
  Write-Host '     Bawaannya 800 x 600, membuat gambar buram dan berbingkai.'
  try { Set-Clipboard $hidup[0]; Write-Host '     Yang paling atas sudah disalin, tinggal Ctrl+V. Bila ditolak, coba yang di bawahnya.' } catch { }
} else {
  Write-Host '  3. Tidak ada nama domain yang hidup. Biasanya router atau DNS memblokirnya.' -ForegroundColor Yellow
  Write-Host '     Jalankan pasang-domain.bat, atau pakai cara jendela di bawah ini.'
}
if ($TanpaTanya) { exit 0 }

Write-Host ''
Write-Host '  LIVE Studio tetap menolak? Pakai cara jendela, tidak butuh alamat sama sekali.'
$j = Read-Host '  Ketik J lalu Enter untuk membuka game sebagai jendela, atau Enter saja untuk selesai'
if ($j -match '^[jJyY]') {
  $exe = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $exe) { Write-Host '  Chrome atau Edge tidak ditemukan.'; exit 1 }
  $profil = Join-Path $env:LOCALAPPDATA 'DermagaSenja'
  Start-Process -FilePath $exe -ArgumentList @("--app=$langsung", "`"--user-data-dir=$profil`"", '--window-size=600,1040', '--window-position=0,0', '--autoplay-policy=no-user-gesture-required', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=CalculateNativeWinOcclusion', '--no-first-run', '--no-default-browser-check')
  Write-Host ''
  Write-Host '  Di LIVE Studio: Add source, Window capture, pilih jendela "Dermaga Senja".'
  Write-Host '  Potong bagian judul jendela, lalu besarkan sampai memenuhi layar portrait.'
  Write-Host '  Jendelanya boleh tertutup aplikasi lain, tetapi jangan di-minimize.'
  Write-Host '  Untuk suara, nyalakan audio desktop di LIVE Studio.'
}
