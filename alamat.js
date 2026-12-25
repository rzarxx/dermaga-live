/* Memilih alamat jaringan yang benar. Adaptor VirtualBox, VMware, Hyper-V, Docker, dan VPN tidak bisa dijangkau dari PC lain, jadi ditaruh paling belakang. */
const NAMA = /virtualbox|vbox|vmware|vmnet|vethernet|hyper-?v|wsl|docker|^br-|^veth|virbr|tailscale|zerotier|hamachi|radmin|vpn|^tun|^tap|wireguard|bluetooth|loopback/i;
const MAC = /^(0a:00:27|08:00:27|00:50:56|00:0c:29|00:05:69|00:15:5d|02:42)/i;   // VirtualBox, VMware, Hyper-V, Docker
const rumah = ip => /^192\.168\./.test(ip) ? 0 : /^10\./.test(ip) ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 2 : 3;
exports.urutkan = kartu => Object.entries(kartu).flatMap(([nama, L]) => (L || []).filter(i => (i.family === 'IPv4' || i.family === 4) && !i.internal).map(i => ({ nama, ip: i.address, maya: NAMA.test(nama) || MAC.test(i.mac || '') || /^(192\.168\.56|169\.254)\./.test(i.address) })))
  .sort((a, b) => a.maya - b.maya || rumah(a.ip) - rumah(b.ip));
/* Nama domain umum yang selalu menunjuk ke alamat IP di dalamnya, tanpa perlu memasang apa pun. LIVE Studio menerimanya karena berbentuk domain biasa. */
exports.samaran = ip => { const s = ip.replace(/\./g, '-'); return ip === '127.0.0.1' ? ['dermaga.localtest.me', 'dermaga.lvh.me', s + '.nip.io'] : [s + '.nip.io', s + '.sslip.io']; };
