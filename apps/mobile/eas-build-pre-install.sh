#!/usr/bin/env bash
set -e
echo "=== EAS pre-install ==="
npm install -g pnpm@12.9.1 --silent
cd ../..
echo "Installing from monorepo root: $(pwd)"
pnpm install --no-frozen-lockfile
echo "=== Done ==="
