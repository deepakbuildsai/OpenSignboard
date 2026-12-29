#!/bin/bash
# Double-click this file. If macOS blocks it: System Settings > Privacy & Security > Open Anyway.
cd "$(dirname "$0")" || exit 1
bash setup/unix.sh || { echo; read -r -p "Press Enter to close this window. "; }
