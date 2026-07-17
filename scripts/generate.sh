#!/usr/bin/env bash
# Regenerate the committed language packages (python/, ts/) from v1/*.proto.
#
# Deterministic by construction — CI re-runs this and fails on any diff
# (see .github/workflows/ci.yml), so generated output can never drift from
# the protos. Requirements:
#   * buf $BUF_VERSION on PATH (exact version — codegen output differs across
#     versions, which would break the drift gate)
#   * pnpm (installs the pinned protoc-gen-es from ts/package.json)
set -euo pipefail
cd "$(dirname "$0")/.."

# Byte-determinism: glob expansion order (the generated __init__) must not
# depend on the machine's locale collation.
export LC_ALL=C

BUF_VERSION="1.50.0"

have="$(buf --version 2>/dev/null || echo none)"
if [ "$have" != "$BUF_VERSION" ]; then
    echo "error: buf $BUF_VERSION required (found: $have)" >&2
    echo "  curl -sSL https://github.com/bufbuild/buf/releases/download/v$BUF_VERSION/buf-\$(uname -s)-\$(uname -m) -o ~/.local/bin/buf && chmod +x ~/.local/bin/buf" >&2
    exit 1
fi

# protoc-gen-es (version pinned by ts/package.json + lockfile). --ignore-scripts:
# we only need the plugin binary here — the package's own `prepare` (tsc) would
# fail before generation has produced ts/src/v1/*_pb.ts.
(cd ts && pnpm install --frozen-lockfile --ignore-scripts --silent)

# Clean slate for GENERATED files only, so a proto deletion deletes its module
# too. Curated files survive: ts/src/v1/index.ts (the package's public API —
# namespace aliases + convenience re-exports) is hand-maintained; the Python
# __init__ is regenerated below.
rm -f python/src/asimov_protocol/v1/*_pb2.py python/src/asimov_protocol/v1/*_pb2.pyi ts/src/v1/*_pb.ts
mkdir -p python/src/asimov_protocol/v1 ts/src/v1

buf generate

# ── Python post-processing ──────────────────────────────────────────────────
# protoc emits bare sibling imports (`import asimov_common_pb2 as …`) because
# the proto module compiles files at its root. Rewrite them package-relative
# so the package imports cleanly anywhere — no sys.path injection.
# (Temp-file dance instead of `sed -i`: BSD/macOS sed treats -i differently,
# and this script is the documented local workflow on any OS.)
for f in python/src/asimov_protocol/v1/*_pb2.py python/src/asimov_protocol/v1/*_pb2.pyi; do
    [ -e "$f" ] || continue
    sed -E 's/^import ([a-z0-9_]+_pb2)( as | *$)/from . import \1\2/' "$f" > "$f.tmp"
    mv "$f.tmp" "$f"
done

# Package inits: plain re-exports, regenerated so a new proto file is
# automatically exported (and a removed one automatically dropped).
{
    echo '"""Asimov protocol v1 — generated protobuf modules (do not hand-edit)."""'
    for f in python/src/asimov_protocol/v1/*_pb2.py; do
        echo "from . import $(basename "$f" .py)"
    done
    echo
    echo "__all__ = ["
    for f in python/src/asimov_protocol/v1/*_pb2.py; do
        echo "    \"$(basename "$f" .py)\","
    done
    echo "]"
} > python/src/asimov_protocol/v1/__init__.py

# Marker so mypy/pyright consume the generated .pyi stubs.
touch python/src/asimov_protocol/py.typed

echo "OK: regenerated python/src/asimov_protocol/v1 + ts/src/v1"
