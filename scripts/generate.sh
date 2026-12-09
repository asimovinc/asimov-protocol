#!/usr/bin/env bash
# Rebuild gen/ — the committed, installable language packages — from v1/*.proto,
# the wire version in PROTOCOL_VERSION and the hand-maintained package scaffolding in pkg/.
#
# gen/ is 100% produced by this script (generated code AND scaffolding copies),
# so NOTHING under gen/ is ever hand-edited: change protos in v1/ or curated
# files in pkg/, run this, commit everything together. CI re-runs this and
# fails on any diff (see .github/workflows/ci.yml), which mechanically rejects
# both stale output and hand-edits inside gen/.
#
# Requirements:
#   * buf $BUF_VERSION on PATH (exact version — codegen output differs across
#     versions, which would break the drift gate)
#   * node (generates shared alert catalog data for C, Python, and TypeScript)
#   * pnpm (installs the pinned protoc-gen-es from pkg/ts's lockfile)
#   * protoc-gen-nanopb and nanopb_generator on PATH, the nanopb release vendored
#     in pkg/c/nanopb (the Dockerfile pins the wheel; checked below)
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

# Refuse to destroy uncommitted work inside gen/: hand-edits there are always
# wrong (see CLAUDE.md), but silently vaporizing them is hostile — surface it.
# FORCE=1 skips the guard (e.g. after deliberately reverting an experiment).
if [ "${FORCE:-0}" != "1" ] && [ -n "$(git status --porcelain gen/ 2>/dev/null)" ]; then
    echo "error: gen/ has uncommitted changes — they would be destroyed." >&2
    echo "       gen/ is never hand-edited (edit v1/ or pkg/ instead)." >&2
    echo "       Rerun with FORCE=1 to discard them." >&2
    exit 1
fi

# Clean slate: gen/ is rebuilt from scratch every run so deletions in protos or
# pkg/ propagate. (node_modules is re-created by the pinned-lockfile install.)
rm -rf gen
mkdir -p gen/c gen/python/src/asimov_protocol/v1 gen/ts/src/v1

# Scaffolding + curated public-API files come from pkg/ verbatim.
cp -R pkg/c/. gen/c/
cp -R pkg/python/. gen/python/
cp -R pkg/ts/. gen/ts/

# One hand-maintained alert catalog produces matching Python, TypeScript and C:
# every reader names an alert code, and shows what it means, from the same list.
node pkg/alerts/generate.mjs

# The wire version, kept once in PROTOCOL_VERSION (comment lines, then one number), as a
# constant in each language: every sender stamps it and every reader compares it.
protocol_version=$(sed -e 's/#.*//' -e '/^[[:space:]]*$/d' PROTOCOL_VERSION)
if ! [[ $protocol_version =~ ^[1-9][0-9]*$ ]]; then
    echo "error: PROTOCOL_VERSION must hold one positive integer besides its # comments (found: '$protocol_version')" >&2
    exit 1
fi
cat > gen/c/include/asimov_protocol/protocol_version.generated.h <<EOF
/* Generated from PROTOCOL_VERSION by scripts/generate.sh. Do not edit. */
#ifndef ASIMOV_PROTOCOL_PROTOCOL_VERSION_GENERATED_H
#define ASIMOV_PROTOCOL_PROTOCOL_VERSION_GENERATED_H

/** The asimov.io wire version: RobotCommand.protocol_version and RobotState.protocol_version. */
#define ASIMOV_PROTOCOL_VERSION ${protocol_version}U

#endif /* ASIMOV_PROTOCOL_PROTOCOL_VERSION_GENERATED_H */
EOF
cat > gen/python/src/asimov_protocol/_protocol_version.py <<EOF
# Generated from PROTOCOL_VERSION by scripts/generate.sh. Do not edit.

#: The asimov.io wire version: RobotCommand.protocol_version and RobotState.protocol_version.
PROTOCOL_VERSION = ${protocol_version}
EOF
cat > gen/ts/src/_protocol_version.generated.ts <<EOF
// Generated from PROTOCOL_VERSION by scripts/generate.sh. Do not edit.

/** The asimov.io wire version: RobotCommand.protocolVersion and RobotState.protocolVersion. */
export const PROTOCOL_VERSION = ${protocol_version};
EOF

# protoc-gen-es (version pinned by pkg/ts's package.json + lockfile).
# --ignore-scripts: we only need the plugin binary — the package's own
# `prepare` (tsc) runs at CONSUME time, after generation exists.
# (No --silent: it would swallow ERR_PNPM_OUTDATED_LOCKFILE and leave a
# naked exit-1 when pkg/ts's lockfile is stale vs its package.json.)
(cd gen/ts && pnpm install --frozen-lockfile --ignore-scripts)

buf generate

# ── nanopb C for the firmware ───────────────────────────────────────────────
# gen/c/v1/*.pb.{c,h}: a second template (buf.gen.nanopb.yaml) so the plugin gets only the
# four files the firmware compiles. The plugin's release must be the vendored runtime's
# (pkg/c/nanopb): the generated headers carry PB_PROTO_HEADER_VERSION and pb.h refuses
# another release's, which would fail every consumer's compile rather than this script.
nanopb_runtime=$(sed -nE 's/^#define NANOPB_VERSION "(nanopb-[0-9.]+)"$/\1/p' pkg/c/nanopb/pb.h)
nanopb_generator_version=$(nanopb_generator --version 2>/dev/null || echo none)
if [ -z "$nanopb_runtime" ] || [ "$nanopb_generator_version" != "$nanopb_runtime" ]; then
    echo "error: nanopb generator is '$nanopb_generator_version', the vendored runtime is '${nanopb_runtime:-?}'" >&2
    echo "       (pkg/c/nanopb/README.md; the Dockerfile pins the wheel: use scripts/generate-docker.sh)" >&2
    exit 1
fi
buf generate --template buf.gen.nanopb.yaml
for f in asimov_command asimov_common asimov_diagnostics asimov_state; do
    [ -s "gen/c/v1/$f.pb.c" ] && [ -s "gen/c/v1/$f.pb.h" ] || { echo "error: nanopb did not write gen/c/v1/$f.pb.{c,h}" >&2; exit 1; }
done

# ── Python post-processing ──────────────────────────────────────────────────
# protoc emits bare sibling imports (`import asimov_common_pb2 as …`) because
# the proto module compiles files at its root. Rewrite them package-relative
# so the package imports cleanly anywhere — no sys.path injection.
# (Temp-file dance instead of `sed -i`: BSD/macOS sed treats -i differently,
# and this script is the documented local workflow on any OS.)
for f in gen/python/src/asimov_protocol/v1/*_pb2.py gen/python/src/asimov_protocol/v1/*_pb2.pyi; do
    [ -e "$f" ] || continue
    sed -E 's/^import ([a-z0-9_]+_pb2)( as | *$)/from . import \1\2/' "$f" > "$f.tmp"
    mv "$f.tmp" "$f"
done

# Package inits: plain re-exports, regenerated so a new proto file is
# automatically exported (and a removed one automatically dropped).
{
    echo '"""Asimov protocol v1 — generated protobuf modules (do not hand-edit)."""'
    for f in gen/python/src/asimov_protocol/v1/*_pb2.py; do
        echo "from . import $(basename "$f" .py)"
    done
    echo
    echo "__all__ = ["
    for f in gen/python/src/asimov_protocol/v1/*_pb2.py; do
        echo "    \"$(basename "$f" .py)\","
    done
    echo "]"
} > gen/python/src/asimov_protocol/v1/__init__.py

# Marker so mypy/pyright consume the generated .pyi stubs.
touch gen/python/src/asimov_protocol/py.typed

# The Python package as a Bazel target (the C targets are pkg/c/BUILD.bazel, copied above):
# for a consumer that builds with Bazel (the firmware's FIL harness). Its protobuf runtime is
# the consumer's, from its own pip hub, as pyproject.toml's dependency is for pip.
cat > gen/BUILD.bazel <<'EOF'
# Generated by ../scripts/generate.sh; do not edit (../CLAUDE.md).
load("@rules_python//python:defs.bzl", "py_library")

package(default_visibility = ["//visibility:public"])

# asimov_protocol.v1.*_pb2 and the alert resolver, importable from a Bazel py_* target that
# also depends on the protobuf runtime (>= the floor in python/pyproject.toml).
py_library(
    name = "python",
    srcs = glob(["python/src/asimov_protocol/**/*.py"]),
    imports = ["python/src"],
)
EOF

# The do-not-edit guide inside gen/ — itself generated, like everything here.
cat > gen/README.md <<'EOF'
# gen/ — generated. Do not edit anything in this directory.

Every file under `gen/` (including this one) is produced by
`../scripts/generate.sh` from:

  * `../v1/*.proto`  — the protocol source of truth
  * `../PROTOCOL_VERSION` — the wire version every message carries
  * `../pkg/`        — hand-maintained package scaffolding + curated API files

To change something here, edit those sources and re-run the script. CI
regenerates on every PR and fails on any difference, so hand-edits cannot
merge. See ../CLAUDE.md for the full rules.

Installable packages:
  * `python/` → pip/uv, `#subdirectory=gen/python`; Bazel: `@asimov_protocol//gen:python`
  * `ts/`     → pnpm,  `#…&path:gen/ts`
  * `c/`      → the alert resolver + catalog data, the v1 messages as nanopb C (`c/v1/`)
                and the nanopb runtime (`c/nanopb/`); Bazel: `@asimov_protocol//gen/c:*`
EOF

# ── Post-generation assertions ──────────────────────────────────────────────
# 1. Curated TS index must export every generated module. Python's v1 __init__
#    is regenerated above so a new proto is auto-exported — but the TS index is
#    hand-curated, and a missing entry would make the new module silently
#    unreachable (the exports map only exposes "." and "./v1").
for f in gen/ts/src/v1/*_pb.ts; do
    base="$(basename "$f" .ts)"
    if ! grep -q "from './${base}.js'" pkg/ts/src/v1/index.ts; then
        echo "error: pkg/ts/src/v1/index.ts does not export './${base}.js' —" >&2
        echo "       add the new module to the curated index and regenerate." >&2
        exit 1
    fi
done

# 2. The version must agree everywhere it is declared (three files + the git
#    tag a release will use). Tags are immutable on this repo — catching a
#    mismatch after tagging is too late.
py_ver=$(sed -nE 's/^version = "([^"]+)"/\1/p' pkg/python/pyproject.toml | head -1)
ts_ver=$(sed -nE 's/^  "version": "([^"]+)",$/\1/p' pkg/ts/package.json | head -1)
init_ver=$(sed -nE 's/^__version__ = "([^"]+)"$/\1/p' pkg/python/src/asimov_protocol/__init__.py | head -1)
if [ -z "$py_ver" ] || [ "$py_ver" != "$ts_ver" ] || [ "$py_ver" != "$init_ver" ]; then
    echo "error: version mismatch — pyproject=$py_ver package.json=$ts_ver __init__=$init_ver" >&2
    echo "       bump all three together (and tag v\$version after merge)." >&2
    exit 1
fi

echo "OK: rebuilt gen/ (python + ts + c) from v1/*.proto + pkg/ (version $py_ver, protocol_version $protocol_version)"
