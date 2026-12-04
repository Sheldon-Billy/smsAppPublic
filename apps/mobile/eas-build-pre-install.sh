#!/usr/bin/env bash
# EAS Build pre-install hook for pnpm monorepo
# Runs pnpm install from the monorepo root so the workspace lockfile resolves correctly.

set -euo pipefail

echo "--- Installing pnpm ---"
npm install -g pnpm@12.9.1

echo "--- Installing workspace dependencies from monorepo root ---"
cd ../..
pnpm install --frozen-lockfile

echo "--- Pre-install complete ---"
