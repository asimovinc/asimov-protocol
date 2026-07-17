# The generation toolchain, pinned once for every client and for CI.
#
# This image exists so `scripts/generate.sh` runs in an IDENTICAL environment
# on any machine (macOS/Linux, teammate laptop or GitHub runner) — no local
# buf/pnpm/node setup, no version skew. It is the single source of truth for
# toolchain versions; scripts/generate.sh's own pin checks are the fallback
# for direct (non-docker) runs.
#
# Usage (teammates): ./scripts/generate-docker.sh   ← the recommended path
# CI builds and runs this same image (see .github/workflows/ci.yml).
FROM node:22-bookworm-slim

# git: generate.sh's dirty-gen/ guard; curl/ca-certificates: buf download +
# the remote-plugin calls buf makes at generate time.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# buf — exact version, must match BUF_VERSION in scripts/generate.sh.
ARG BUF_VERSION=1.50.0
RUN curl -fsSL "https://github.com/bufbuild/buf/releases/download/v${BUF_VERSION}/buf-Linux-$(uname -m)" \
        -o /usr/local/bin/buf \
    && chmod +x /usr/local/bin/buf \
    && buf --version

# pnpm — pinned via a global npm install, NOT corepack: corepack activation is
# per-user state, and this container runs as the HOST user (arbitrary UID), so
# a build-time corepack pin silently wouldn't apply at run time.
ARG PNPM_VERSION=10.33.0
RUN npm install -g "pnpm@${PNPM_VERSION}" && pnpm --version

# The repo is bind-mounted at /work and the container runs as the HOST user
# (see generate-docker.sh), so generated files land with your ownership.
WORKDIR /work
ENTRYPOINT ["./scripts/generate.sh"]
