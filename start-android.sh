#!/data/user/0/com.agy/files/usr/bin/bash
set -e
export NEXT_DISABLE_TURBOPACK=1
export NEXT_TEST_WASM_DIR="/data/user/0/com.agy/files/projects/dossier/node_modules/@next/swc-wasm-nodejs"
export NODE_OPTIONS="--require /data/user/0/com.agy/files/usr/lib/dns-fallback.js ${NODE_OPTIONS:-}"
exec node /data/user/0/com.agy/files/projects/dossier/node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
