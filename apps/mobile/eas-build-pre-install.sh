#!/usr/bin/env bash
# EAS Build pre-install hook for pnpm monorepo
# Installs dependencies from the monorepo root so the lockfile resolves correctly

set -euo pipefail

echo "--- Installing pnpm globally ---"
npm install -g pnpm@12.9.1

echo "--- Running pnpm install from monorepo root ---"
# Move up two levels from apps/mobile to the repo root
cd ../..
pnpm install --no-frozen-lockfile

echo "--- Pre-install complete ---"
