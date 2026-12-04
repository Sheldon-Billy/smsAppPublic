#!/usr/bin/env bash
# EAS Build pre-install hook
# Handles pnpm monorepo with lockfile v9 (multi-document YAML)

set -e

echo "=== EAS pre-install: fixing pnpm monorepo ==="

# Install matching pnpm version
npm install -g pnpm@12.9.1 --silent

# Move to monorepo root (we are in apps/mobile)
cd ../..
echo "Working dir: $(pwd)"

# pnpm v9 lockfile uses multi-document YAML which older EAS pnpm rejects.
# Run install without frozen lockfile to let pnpm resolve freely.
echo "Running pnpm install..."
pnpm install --no-frozen-lockfile

echo "=== Pre-install complete ==="
