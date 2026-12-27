#!/usr/bin/env bash
set -euo pipefail

case "$1" in
  tools)
    npm ci --ignore-scripts --no-audit --no-fund
    python -m unittest
    node test.cjs
    for file in docs/*.js *.cjs; do node --check "$file"; done
    ;;
  site)
    python archive.py
    node --max-old-space-size=4096 build.cjs
    node check-dist.cjs
    ;;
  *) exit 2 ;;
esac
