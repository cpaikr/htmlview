#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
tarball=$(node scripts/pack-release.mjs "$tmp")
node scripts/runtime.mjs "$tarball" "$tmp/runtime"
docker run --rm --network none -v "$tmp/runtime:/runtime:ro" \
  -v "$PWD/validation/package:/tests:ro" node:22-bookworm \
  bash /tests/linux-smoke.sh
