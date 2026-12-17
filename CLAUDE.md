# CLAUDE.md — asimov-protocol

The agent rulebook for this repo — the **source of truth** for how to work here
(AGENTS.md just points at this file).

## What this repo is

The Asimov robot protobuf definitions (`proto/*.proto`) — the wire contract shared
by Edge, the Manager and the C firmware (via nanopb) — plus the
**committed, installable language packages and C contract headers** built from
them under `gen/`. The Python package is published to PyPI as
`asimov-protocol` on every release (RELEASING.md); the TypeScript package and C
artifacts are consumed from git tags.

## Layout — three zones, three rules

```
proto/*.proto   SOURCE OF TRUTH — the protocol. Edit here.
PROTOCOL_VERSION  the wire version every message carries (RELEASING.md). Edit here.
pkg/         HAND-MAINTAINED — C/Python/TS package structure, language-native
             resolver logic, packaging metadata, READMEs, and curated exports.
             Edit here.
gen/         GENERATED — never edit ANYTHING under gen/, including its README.
             100% produced by scripts/generate.sh (generated protobuf/catalog
             data AND verbatim copies of pkg/{c,python,ts}). CI regenerates
             every PR and fails on any diff, so a hand-edit here cannot merge.
```

## The workflow (non-negotiable)

1. Edit `proto/*.proto` and/or `pkg/`, and **commit the source change on its own**
   — a commit that touches NO generated files. This is the reviewable, human
   commit.
2. Run `./scripts/generate-docker.sh` — the recommended path: runs generation
   inside the pinned toolchain container (Dockerfile), zero local setup, the
   exact environment CI verifies with. (`./scripts/generate.sh` directly works
   too if you have the pinned buf + pnpm locally.)
3. Commit the regenerated `gen/` as a **separate second commit** (suggested
   message: `gen: regenerate for <source commit subject>`). Two commits, one
   PR: reviewers see exactly what the human changed vs what the machine
   emitted, and the machine commit is auditable in isolation.
4. Push both in the same PR. CI checks the PR head, so the intermediate
   proto-only commit doesn't need to be self-consistent — only the head does.
   CI runs: `buf lint` → `buf breaking` (against the PR base, `FILE` or `WIRE`
   rules by `PROTOCOL_VERSION`: RELEASING.md) → full
   regenerate → drift gate → C compile/resolver smoke (normal and
   `-fshort-enums`) → Python install/round-trip smoke → TS build and
   alert-catalog/header checks.
5. Releases are cut in robot, not here: the `prepare-release` workflow opens the version PR, and a `protocol/vX.Y.Z` tag on its merge makes robot's `protocol-release.yml` tag `vX.Y.Z` on the asimov-protocol mirror; that tag runs the mirror's `.github/workflows/release.yml`, which publishes to PyPI (RELEASING.md); X is `PROTOCOL_VERSION`. Consumers bump the version.

**Auto-fix**: if you push only the source commit and forget step 2–3, the PR
drift gate regenerates and pushes the `gen: regenerate …` commit for you. The
commit is created via GitHub's `createCommitOnBranch` API, so it is
**GitHub-signed (verified)** — a runner-side `git push` would be unsigned no
matter the token. Credential (repo secrets), one of:

- `GH_APP_ID` + `GH_APP_PRIVATE_KEY` — a GitHub App: the commit is authored
  by `<app>[bot]`, the proper machine identity. **Preferred.**
- `REGEN_TOKEN` — a fine-grained PAT (Contents read/write): works, but the
  commit is attributed to the PAT's owner.

(The default CI token can't be used: its pushes don't retrigger checks, which
would leave the bot commit uncheckable.) The bot never rewrites your commits —
it only ever appends the machine commit; if its own commit still drifts
(non-determinism), it fails loudly rather than looping. With no secret, the
drift gate is verify-only: red with instructions.

## Generation flow — what `scripts/generate.sh` actually does

In order (each step exists for a reason; don't reorder casually):

1. **Guard: dirty `gen/`** — refuses to run if `gen/` has uncommitted changes
   (they'd be destroyed; hand-edits there are always a mistake). `FORCE=1`
   overrides.
2. **`rm -rf gen/`** — clean slate, so deletions in protos or `pkg/` propagate
   (no stale generated files can survive).
3. **Copy `pkg/{c,python,ts}` → `gen/`** verbatim — package scaffolding,
   language-native resolver logic, READMEs, and curated public-API files.
4. **Generate the alert catalog** — checks `pkg/alerts/catalog.json` and emits
   matching C/Python/TS alert codes plus row-shaped catalog data. Then the wire
   version: `PROTOCOL_VERSION` as a C/Python/TS constant.
5. **`pnpm install --frozen-lockfile --ignore-scripts`** in `gen/ts` — installs
   the exact pinned `protoc-gen-es` from the lockfile (scripts skipped: the
   package's `prepare`/tsc runs at consume time, not now).
6. **`buf generate`** — compiles `proto/*.proto` and dispatches to the plugins:
   Python + `.pyi` via version+revision-pinned REMOTE plugins (run on buf's
   servers → machine-independent bytes), TS via the local `protoc-gen-es`.
   Then `buf generate --template buf.gen.nanopb.yaml`: the four files the
   firmware compiles, as nanopb C into `gen/c/include/asimov_protocol/` through the `protoc-gen-nanopb`
   wheel the Dockerfile pins, after checking that its release is the runtime
   vendored in `pkg/c/nanopb/` (the generated headers refuse any other).
7. **Python import rewrite** — protoc emits bare sibling imports
   (`import x_pb2`) because the protos compile at module root; a portable sed
   rewrites them to relative (`from . import x_pb2`) so the package needs no
   `sys.path` tricks.
8. **Append protobuf module exports to the Python package initializer** (a new proto is
   exported without human action), drop the `py.typed` marker, and write
   `gen/BUILD.bazel` (the Python package as a Bazel `py_library`; the C targets
   are `pkg/c/BUILD.bazel`, copied in step 3).
9. **Emit `gen/README.md`** — the do-not-edit guide, itself generated.
10. **Assertions** (fail loudly, exit 1): the curated TS `src/index.ts` exports
   every generated `*_pb.ts` (a new proto can't be silently unreachable to TS
   consumers); the version agrees across pyproject / package.json /
   `__version__` (tags are immutable — a mismatch must die before tagging).

CI runs this exact flow (same container) and then byte-diffs the result
against what you committed — that diff being empty is the whole guarantee.

## Hard rules

- **Never hand-edit `gen/`.** Regeneration is the only writer.
- **Never bypass `scripts/generate.sh`** (don't invoke `buf generate` directly
  — the script pins toolchain versions and post-processes Python imports).
- **Keep proto paths stable relative to the Buf module root** (files at the
  root, bare imports, unversioned packages `asimov.io` / `menlo.edge`).
  Python and TypeScript expose bindings at their package roots; C exposes
  them under `asimov_protocol/`. These paths are independent of the wire version.
- **A breaking wire change raises `PROTOCOL_VERSION`**, by one and once per robot
  release, in the same PR as the firmware/Edge/Manager/SDK changes; never a new
  version directory or a copy of the protos. A removed field's number is
  `reserved`, a retyped field takes a new number, and `protocol_version` stays
  field 8 / field 24. RELEASING.md ("Changing the wire") has the rule; CI's
  `buf breaking` and `scripts/breaking-rules.sh` enforce it.
- **Version pins move in pairs**: the remote-plugin pin in `buf.gen.yaml` ↔
  the `protobuf>=` floor in `pkg/python/pyproject.toml`; the
  `@bufbuild/protoc-gen-es` devDep ↔ the `@bufbuild/protobuf` peerDep in
  `pkg/ts/package.json`; `BUF_VERSION` in `scripts/generate.sh` ↔ the
  `BUF_VERSION` ARG in the `Dockerfile` (the toolchain image CI and
  `generate-docker.sh` share — the single environment definition); the
  `NANOPB_VERSION` wheel in the `Dockerfile` ↔ the runtime vendored in
  `pkg/c/nanopb/` (`generate.sh` refuses a mismatch).

## Installing (consumers)

```bash
# Python (pip/uv)
uv add "asimov-protocol @ git+ssh://git@github.com/asimovinc/asimov-protocol@v1.0.0#subdirectory=gen/python"
# TypeScript (pnpm)
pnpm add "asimovinc/asimov-protocol#v1.0.0&path:gen/ts"
```

pnpm ≥10 blocks dependency build scripts by default — the TS package builds its
`dist/` via `prepare`, so consumers must whitelist it once in their
`pnpm-workspace.yaml`:

```yaml
onlyBuiltDependencies:
  - "@menlo/asimov-protocol"
```

## Consumers to keep in mind

- **Edge and the Manager** (robot's `apps/edge`, `apps/manager`): install
  `gen/python` as a uv path dependency, so a schema change is tested against them in
  the same PR.
- **the SDK** (robot's `sdk/`): uses the PyPI release; it is mirrored and must
  stay self-contained.
- **the firmware** (robot's `firmware/`): depends on this directory as the Bazel
  module `asimov_protocol` (`MODULE.bazel`, by path) and compiles the committed
  `gen/c/include/asimov_protocol/*.pb.c` with the vendored runtime; it generates nothing itself. So
  a schema change reaches it only through regenerated bindings, which the drift
  gate guarantees. `buf.gen.nanopb.yaml` is the template; keep its `paths` to
  the files the firmware compiles.

## Branches

The protocol is developed in robot's `protocol/`, through robot pull requests
to robot's `main`. The asimovinc/asimov-protocol mirror is written by the
mirror only.
