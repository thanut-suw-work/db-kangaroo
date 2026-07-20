#!/usr/bin/env bash

set -euo pipefail

echo "Running project validation..."

npm run lint
npm run typecheck
npm run test
npm run test:e2e

echo "Validation passed."
