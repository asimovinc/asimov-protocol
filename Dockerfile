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
# the remote-plugin calls buf makes at generate time; gcc/libc6-dev: compile the
# generated C resolver in the same pinned image that produces its catalog data.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git curl ca-certificates gcc libc6-dev \
    && rm -rf /var/lib/apt/lists/*

# buf — exact version, must match BUF_VERSION in scripts/generate.sh.
# sha256-verified: release assets are silently replaceable upstream, and this
# binary runs against the repo on every generate. Sums from the release's
# sha256.txt; both arches so Apple-Silicon docker (linux/arm64) works too.
ARG BUF_VERSION=1.50.0
RUN set -eux; \
    arch="$(uname -m)"; \
    case "$arch" in \
        x86_64)  sha="154ea883ce098eac4fa106ff9ee4e4964bb97f809dd8ec9c34a432b466ce1494" ;; \
        aarch64) sha="5d630153d4d7aae1093f964ed15f1391ce9288f2d4192a4818c18443b3565bbf" ;; \
        *) echo "unsupported arch: $arch" >&2; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/bufbuild/buf/releases/download/v${BUF_VERSION}/buf-Linux-${arch}" \
        -o /usr/local/bin/buf; \
    echo "${sha}  /usr/local/bin/buf" | sha256sum -c -; \
    chmod +x /usr/local/bin/buf; \
    buf --version

# pnpm — pinned via a global npm install, NOT corepack: corepack activation is
# per-user state, and this container runs as the HOST user (arbitrary UID), so
# a build-time corepack pin silently wouldn't apply at run time.
ARG PNPM_VERSION=10.33.0
RUN npm install -g "pnpm@${PNPM_VERSION}" && pnpm --version

# The repo is bind-mounted at /work and the container runs as the HOST user
# (see generate-docker.sh), so generated files land with your ownership.
WORKDIR /work
ENTRYPOINT ["./scripts/generate.sh"]
