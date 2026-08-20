#!/usr/bin/env bash
set -euo pipefail

IMAGE_NAME="${IMAGE_NAME:-ghcr.io/rutenioum/serverstatus-rust}"
DEFAULT_PLATFORMS="linux/amd64"
GHCR_USER="${GHCR_USER:-rutenioum}"

usage() {
  cat <<'EOF'
Usage: publish-ghcr.sh <tag> [platforms]

Build the frontend, run frontend tests, build the Docker image locally,
and push both the requested tag and latest to GHCR.

Default platforms: linux/amd64
Example:
  bash scripts/publish-ghcr.sh v1.8.3
  bash scripts/publish-ghcr.sh v1.8.3 linux/amd64,linux/arm64

Environment:
  IMAGE_NAME   Override image name (default: ghcr.io/rutenioum/serverstatus-rust)
  GHCR_USER    GHCR username (default: rutenioum)
  GHCR_TOKEN   Optional token used to log in to ghcr.io automatically
EOF
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  usage
  exit 0
fi

TAG="${1:-}"
PLATFORMS="${2:-${DEFAULT_PLATFORMS}}"

if [[ -z "${TAG}" ]]; then
  usage >&2
  exit 2
fi

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "error: required command not found: $1" >&2
    exit 1
  fi
}

require_command docker
require_command npm

if ! docker info >/dev/null 2>&1; then
  echo "error: Docker daemon is unavailable" >&2
  exit 1
fi

if ! docker buildx version >/dev/null 2>&1; then
  echo "error: docker buildx is unavailable" >&2
  exit 1
fi

if [[ -n "${GHCR_TOKEN:-}" ]]; then
  printf '%s' "${GHCR_TOKEN}" | docker login ghcr.io -u "${GHCR_USER}" --password-stdin >/dev/null
elif [[ ! -f "${HOME}/.docker/config.json" ]] || ! grep -q 'ghcr\.io' "${HOME}/.docker/config.json"; then
  echo "error: GHCR login was not detected" >&2
  echo "run: docker login ghcr.io -u ${GHCR_USER}" >&2
  echo "or set GHCR_TOKEN before running this script" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
FRONTEND_DIR="${ROOT_DIR}/frontend"

printf '\n==> Frontend dependencies\n'
cd "${FRONTEND_DIR}"
if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
fi

printf '\n==> Frontend tests\n'
npm test

printf '\n==> Frontend production build\n'
npm run build

printf '\n==> Docker build and GHCR push\n'
cd "${ROOT_DIR}"
docker buildx build \
  --platform "${PLATFORMS}" \
  --file Dockerfile \
  --tag "${IMAGE_NAME}:${TAG}" \
  --tag "${IMAGE_NAME}:latest" \
  --push \
  .

printf '\nPublished:\n  %s:%s\n  %s:latest\nPlatforms: %s\n' \
  "${IMAGE_NAME}" "${TAG}" "${IMAGE_NAME}" "${PLATFORMS}"
