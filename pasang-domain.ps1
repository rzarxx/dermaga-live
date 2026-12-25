# Memasang domain lokal untuk TikTok LIVE Studio dengan menambah satu baris di berkas hosts Windows.
# Dijalankan lewat pasang-domain.bat di PC yang membuka LIVE Studio.
param([string]$Ip = '', [string]$Hosts = '', [switch]$Hapus, [switch]$TanpaTanya)
$ErrorActionPreference = 'Stop'
$domain = 'dermaga.local'; $port = 3000
$cfg = Join-Path $PSScriptRoot 'config.json'
if (Test-Path $cfg) { try { $c = Get-Content $cfg -Raw | ConvertFrom-Json; if ($c.domainLokal) { $domain = ([string]$c.domainLokal).ToLower() }; if ($c.port) { $port = $c.port } } catch { } }
if ($domain -notmatch '^[a-z0-9-]+(\.[a-z0-9-]+)+$') { Write-Host "Domain di config.json tidak sah: $domain"; exit 1 }
if (-not $Hosts) { $Hosts = Join-Path $env:SystemRoot 'System32\drivers\etc\hosts' }

if (-not $Hapus -and -not $TanpaTanya) {
  Write-Host ''
  Write-Host "  Memasang domain lokal: $domain"
  Write-Host ''
  Write-Host '  Game berjalan di mana?'
  Write-Host '   - Di komputer ini     : langsung tekan Enter'
  Write-Host '   - Di server lain      : ketik alamat IP server, contoh 192.168.1.20'
  Write-Host ''
  $Ip = (Read-Host '  Alamat IP server').Trim()
}
$disini = ($Ip -eq '')
if ($disini) { $Ip = '127.0.0.1' }
$sah = $Ip -match '^\d{1,3}(\.\d{1,3}){3}$' -and -not ($Ip.Split('.') | Where-Object { [int]$_ -gt 255 })
if (-not $sah) { Write-Host "  Alamat IP tidak sah: $Ip. Isi angkanya saja, tanpa http dan tanpa port."; exit 1 }
if ($Ip -like '192.168.56.*') { Write-Host '  Perhatian: 192.168.56.x biasanya milik VirtualBox, bukan alamat server di jaringan.' }

try {
  $enc = [Text.Encoding]::Default
  $isi = ''; if (Test-Path $Hosts) { $isi = [IO.File]::ReadAllText($Hosts, $enc) }
  if (-not (Test-Path "$Hosts.cadangan-dermaga")) { [IO.File]::WriteAllText("$Hosts.cadangan-dermaga", $isi, $enc) }
  # baris lama untuk domain ini dibuang supaya tidak dobel; baris lain tidak disentuh
  $pola = '^\s*[0-9a-fA-F:.]+\s+' + [regex]::Escape($domain) + '\s*(#.*)?$'
  $baris = @($isi -split "`r?`n" | Where-Object { $_ -notmatch $pola })
  while ($baris.Count -gt 0 -and $baris[-1].Trim() -eq '') { if ($baris.Count -eq 1) { $baris = @() } else { $baris = @($baris[0..($baris.Count - 2)]) } }
  if (-not $Hapus) { $baris += "$Ip $domain # Dermaga Senja" }
  [IO.File]::WriteAllText($Hosts, (($baris -join "`r`n") + "`r`n"), $enc)
} catch {
  Write-Host ''
  Write-Host "  Gagal menulis berkas hosts: $($_.Exception.Message)"
  Write-Host '  Klik kanan pasang-domain.bat, pilih Run as administrator. Bila tetap gagal, antivirus mungkin mengunci berkas hosts.'
  exit 1
}
if (Get-Command ipconfig -ErrorAction SilentlyContinue) { ipconfig /flushdns | Out-Null }
if ($Hapus) { Write-Host "  Domain $domain sudah dilepas."; exit 0 }

$jalan = '/tonton'; if ($disini) { $jalan = '/' }
$alamat = "http://${domain}:$port$jalan"
Write-Host ''
Write-Host "  Berhasil. $domain sekarang menuju $Ip"
Write-Host ''
Write-Host '  Tempel alamat ini di TikTok LIVE Studio, sumber Link:'
Write-Host ''
Write-Host "      $alamat" -ForegroundColor Green
Write-Host ''
if (Get-Command Set-Clipboard -ErrorAction SilentlyContinue) { try { Set-Clipboard $alamat; Write-Host '  Alamatnya sudah disalin, tinggal Ctrl+V.' } catch { } }
try { Invoke-WebRequest $alamat -UseBasicParsing -TimeoutSec 5 | Out-Null; Write-Host '  Cek: game terjangkau dari komputer ini.' }
catch { Write-Host '  Cek: game belum terjangkau. Nyalakan server game dulu, lalu buka alamat itu di browser.' }
