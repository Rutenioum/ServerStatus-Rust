#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SCRIPT="${ROOT_DIR}/scripts/publish-ghcr.sh"

help_output="$(bash "${SCRIPT}" --help)"
grep -q 'Usage: publish-ghcr.sh <tag> \[platforms\]' <<<"${help_output}"
grep -q 'Default platforms: linux/amd64' <<<"${help_output}"

if bash "${SCRIPT}" >/dev/null 2>&1; then
  echo "expected missing tag to fail" >&2
  exit 1
fi
