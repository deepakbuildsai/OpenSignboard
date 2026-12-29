#!/usr/bin/env bash
# Prepares this folder on a Mac or on Linux, then opens the menu.
# Node.js is placed in .tools/ inside this folder, only if a suitable one is missing.
# Nothing is installed on the rest of the computer, and no administrator password is needed.
set -euo pipefail
cd "$(dirname "$0")/.."

NODE_VERSION=22.24.0
# From https://nodejs.org/dist/v22.24.0/SHASUMS256.txt
checksum() {
  case "$1" in
    darwin-arm64) echo 3c50870c74752340f1413be9b5005f1b1d71dbbe8e1a890a9425568614a75b5b ;;
    darwin-x64) echo c31d8e8e0312aa534472f9bbc08745cc00df11ec32038a29a52c34a486478741 ;;
    linux-arm64) echo c43161714546e5d65752727747aa2cec49248b03429bc26d406a8c1b097cee85 ;;
    linux-x64) echo 041b90ba23e6cdf953295aa9eb437e4eba1e161eb492d52b63c1860ae428a463 ;;
  esac
}
fail() { printf '\n✗ %s\n' "$1" >&2; exit 1; }
suitable() { command -v "$1" >/dev/null 2>&1 && "$1" -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)' 2>/dev/null; }

own="$PWD/.tools/node"
if suitable "$own/bin/node"; then
  export PATH="$own/bin:$PATH"
elif ! suitable node || ! command -v npm >/dev/null 2>&1; then
  case "$(uname -s)" in Darwin) os=darwin ;; Linux) os=linux ;; *) fail "This file is for Mac and Linux." ;; esac
  case "$(uname -m)" in x86_64 | amd64) cpu=x64 ;; arm64 | aarch64) cpu=arm64 ;; *) fail "This computer type is not supported: $(uname -m)" ;; esac
  name="node-v$NODE_VERSION-$os-$cpu"
  echo "Downloading Node.js $NODE_VERSION, the program that runs your website (about 50 MB)…"
  mkdir -p .tools
  file=".tools/$name.tar.gz"
  url="https://nodejs.org/dist/v$NODE_VERSION/$name.tar.gz"
  if command -v curl >/dev/null 2>&1; then curl -fL --retry 3 --progress-bar -o "$file" "$url" || fail "The download failed. Check your internet connection and start again."
  elif command -v wget >/dev/null 2>&1; then wget -q -O "$file" "$url" || fail "The download failed. Check your internet connection and start again."
  else fail "Install curl first, for example: sudo apt install curl"; fi
  if command -v sha256sum >/dev/null 2>&1; then actual=$(sha256sum "$file"); else actual=$(shasum -a 256 "$file"); fi
  if [ "${actual%% *}" != "$(checksum "$os-$cpu")" ]; then rm -f "$file"; fail "The downloaded file is not the expected one, so it was deleted. Start again."; fi
  rm -rf .tools/node .tools/node-new
  mkdir .tools/node-new
  tar -xzf "$file" -C .tools/node-new --strip-components=1
  mv .tools/node-new .tools/node
  rm -f "$file"
  export PATH="$own/bin:$PATH"
  suitable node || fail "Node.js does not run on this computer. It needs macOS 13.5 or newer, or a current Linux."
fi
exec node scripts/start.js
