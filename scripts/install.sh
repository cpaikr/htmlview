#!/bin/sh
set -eu
version=@VERSION@
platform=$(uname -s)-$(uname -m)
case "$platform" in
@TARGETS@
  *) echo "Unsupported platform: $platform" >&2; exit 1 ;;
esac
archive=htmlview-v$version-$target.tar.gz
base=https://github.com/cpaikr/htmlview/releases/download/v$version
prefix=${HTMLVIEW_PREFIX:-"$HOME/.local"}
case "$prefix" in /*) ;; *) echo "Use an absolute prefix" >&2; exit 1;; esac
# Managed links are matched by text, so give equivalent prefixes one spelling.
mkdir -p "$prefix"
prefix=$(cd "$prefix" && pwd)
lib=$prefix/lib/htmlview
bin=$prefix/bin/htmlview
mkdir -p "$lib" "$prefix/bin"
if [ -e "$bin" ] || [ -L "$bin" ]; then
  case "$(readlink "$bin" || true)" in
    "$lib"/release.*/htmlview) ;;
    *) echo "Existing $bin is not managed by htmlview" >&2; exit 1 ;;
  esac
fi
stage=$(mktemp -d "$prefix/bin/.htmlview.XXXXXXXX")
dir=
cleanup() {
  rm -rf "$stage"
  if [ -n "$dir" ] && [ "$(readlink "$bin" || true)" != "$dir/htmlview" ]; then
    rm -rf "$dir"
  fi
}
trap cleanup EXIT
fetch() {
  if [ -n "${HTMLVIEW_ASSETS:-}" ]; then
    cp "$HTMLVIEW_ASSETS/$1" "$stage/$1"
  else
    curl --proto '=https' -fsSL "$base/$1" -o "$stage/$1"
  fi
}
fetch SHA256SUMS
fetch "$archive"
(
  cd "$stage"
  awk -v file="$archive" '$2 == file {print; n++} END {exit n != 1}' SHA256SUMS > selected
  if command -v sha256sum >/dev/null; then sha256sum -c selected
  else shasum -a 256 -c selected; fi
)
dir=$(mktemp -d "$lib/release.XXXXXXXX")
tar -xzf "$stage/$archive" -C "$dir"
actual=$("$dir/htmlview" --version)
test "$actual" = "htmlview v$version"
ln -s "$dir/htmlview" "$stage/htmlview"
mv -f "$stage/htmlview" "$bin"
dir=
echo "Installed $bin"
