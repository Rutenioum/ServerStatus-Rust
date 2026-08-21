#!/usr/bin/env bash
set -euo pipefail

repo_root=$(cd "$(dirname "$0")/.." && pwd)
template="$repo_root/web/jinja/client-init.jinja.sh"

expected='https://github.com/Rutenioum/ServerStatus-Rust/releases/download/v{{pkg_version}}/client-${arch}-unknown-linux-musl.zip'

if ! grep -Fq "$expected" "$template"; then
  echo "missing fork GitHub Release download URL" >&2
  exit 1
fi

if grep -Eq 'github\.com/zdz/ServerStatus-Rust|d0ge-generic\.pkg\.coding\.net' "$template"; then
  echo "upstream client download source still present" >&2
  exit 1
fi

echo "client init template download source OK"
