#!/bin/sh
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js belum terpasang: https://nodejs.org"; exit 1; }
node pasang.js || exit 1
node jalankan.js "$@"
