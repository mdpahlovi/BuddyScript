#!/bin/sh
# Container entrypoint: apply pending Prisma migrations, then start the app.

set -eu

echo "[entrypoint] Applying Prisma migrations..."
npx --no-install prisma migrate deploy

echo "[entrypoint] Starting application: node dist/main"
exec node dist/main
