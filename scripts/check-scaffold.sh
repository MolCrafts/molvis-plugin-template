#!/usr/bin/env bash
set -euo pipefail

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
if [[ -n "${1:-}" && -f "$1/plugin/package.json" ]]; then
  ln -s "$(cd "$1" && pwd)" "$tmp/molvis"
fi
node bin/molvis-plugin.mjs create "$tmp/demo-plugin" --id com.example.demo --name Demo -y
(
  cd "$tmp/demo-plugin"
  npm install
  npm run typecheck
  npm run build
  test -f .gitignore
)
node --experimental-vm-modules --disable-warning=ExperimentalWarning lib/check-bundle.mjs "$tmp/demo-plugin"
