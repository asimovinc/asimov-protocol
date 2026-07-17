#!/usr/bin/env bash
# Run scripts/generate.sh inside the pinned toolchain container — the
# recommended way to regenerate: zero local setup (no buf, no pnpm, no node),
# identical bytes on any machine, and the exact environment CI verifies with.
#
#   ./scripts/generate-docker.sh            # regenerate gen/
#   FORCE=1 ./scripts/generate-docker.sh    # discard uncommitted gen/ edits
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=asimov-protocol-gen

docker build -q -t "$IMAGE" . >/dev/null

# Run as the host user so gen/ files keep your ownership; HOME=/tmp gives
# pnpm/corepack a writable cache as that user; the git safe.directory env
# lets the dirty-gen guard read the mounted repo.
docker run --rm \
    --user "$(id -u):$(id -g)" \
    -e HOME=/tmp \
    -e FORCE="${FORCE:-0}" \
    -e GIT_CONFIG_COUNT=1 \
    -e GIT_CONFIG_KEY_0=safe.directory \
    -e GIT_CONFIG_VALUE_0='*' \
    -e npm_config_store_dir=/tmp/pnpm-store \
    -v "$PWD:/work" \
    "$IMAGE"
# npm_config_store_dir: the bind mount is a different filesystem from the
# container's /tmp, and pnpm's fallback for that is a LOCAL .pnpm-store inside
# the project — i.e. inside the repo. Pin the store outside the mount.
