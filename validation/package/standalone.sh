#!/usr/bin/env bash
set -euo pipefail
export HTMLVIEW_ASSETS=$(cd "$1" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export HOME=$tmp HTMLVIEW_STATE_DIR=$tmp/state HTMLVIEW_IDLE_MS=1000
unset HTMLVIEW_PREFIX
export PATH=$HOME/.local/bin:/usr/bin:/bin
installer=$HTMLVIEW_ASSETS/install.sh
sh "$installer"
exe=$HOME/.local/bin/htmlview
test -x "$exe"
test "$(command -v htmlview)" = "$exe"
test "$(htmlview --version)" = "htmlview v$2"
sh -c 'test "$(command -v htmlview)" = "$HOME/.local/bin/htmlview" && htmlview --help' >/dev/null
root=$(dirname "$(readlink "$exe")")
test -f "$root/app/skills/htmlview/SKILL.md"
mkdir "$tmp/fixture"
echo '<p>test</p>' >"$tmp/fixture/report.html"
"$root/node" "$(dirname "$0")/installed-workflow.mjs" "$exe" "$tmp/fixture"
# An equivalent spelling of the prefix must still match the managed link.
HTMLVIEW_PREFIX=$HOME//.local/ sh "$installer"
before=$(readlink "$exe")
mkdir "$tmp/bad"
for file in "$HTMLVIEW_ASSETS"/*.tar.gz; do
  echo corrupt >"$tmp/bad/${file##*/}"
done
cp "$HTMLVIEW_ASSETS/SHA256SUMS" "$tmp/bad/"
if HTMLVIEW_ASSETS=$tmp/bad sh "$installer"; then exit 1; fi
test "$before" = "$(readlink "$exe")"
test "$(htmlview --version)" = "htmlview v$2"
test "$(find "$HOME/.local/lib/htmlview" -name 'release.*' -type d | wc -l)" -eq 2
