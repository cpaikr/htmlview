#!/usr/bin/env bash
set -euo pipefail
out=$1
mkdir "$out"
out=$(cd "$out" && pwd)
version=$(node -p 'require("./package.json").version')
runtime=v24.24.0
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
tarball=$(node scripts/pack-release.mjs "$tmp")
node scripts/runtime.mjs "$tarball" "$tmp/tree"
cd "$tmp/tree"
cat >htmlview <<'SH'
#!/bin/sh
set -eu
file=$(readlink "$0" || printf '%s' "$0")
root=${file%/*}
exec "$root/node" "$root/app/dist/cli.js" "$@"
SH
chmod +x htmlview
cd - >/dev/null
sed "s/@VERSION@/$version/" scripts/install.sh | awk '/^@TARGETS@$/ {while ((getline < "scripts/targets")>0) print "  "$1") target="$2" ;;"; next} {print}' >"$out/install.sh"
while read -r platform target digest; do
  file=node-$runtime-$target.tar.gz
  if [[ -n ${NODE_ARCHIVES:-} ]]; then cp "$NODE_ARCHIVES/$file" "$tmp/node.tgz"
  else curl --retry 3 -fsSL "https://nodejs.org/dist/$runtime/$file" -o "$tmp/node.tgz"; fi
  echo "$digest  $tmp/node.tgz" | shasum -a 256 -c -
  for part in bin/node LICENSE; do
    tar -xOf "$tmp/node.tgz" "node-$runtime-$target/$part" >"$tmp/tree/${part##*/}"
  done
  chmod +x "$tmp/tree/node"
  COPYFILE_DISABLE=1 tar -czf "$out/htmlview-v$version-$target.tar.gz" -C "$tmp/tree" htmlview node LICENSE app
done < scripts/targets
cd "$out"
shasum -a 256 install.sh *.tar.gz >SHA256SUMS
