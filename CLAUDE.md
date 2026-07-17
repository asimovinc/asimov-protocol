# CLAUDE.md — asimov-protocol

The agent rulebook for this repo — the **source of truth** for how to work here
(AGENTS.md just points at this file).

## What this repo is

The Asimov robot protobuf definitions (`v1/*.proto`) — the wire contract shared
by mono services, asimov-edge, and the C firmware (via nanopb) — plus the
**committed, installable language packages** built from them under `gen/`.
Consumers install straight from git tags; there is no package registry.

## Layout — three zones, three rules

```
v1/*.proto   SOURCE OF TRUTH — the protocol. Edit here.
pkg/         HAND-MAINTAINED — package scaffolding + curated public API
             (pyproject/package.json/tsconfig/READMEs, python __init__,
             ts index.ts + v1/index.ts). Edit here.
gen/         GENERATED — never edit ANYTHING under gen/, including its README.
             100% produced by scripts/generate.sh (generated code AND verbatim
             copies of pkg/). CI regenerates every PR and fails on any diff,
             so a hand-edit here cannot merge.
```

## The workflow (non-negotiable)

1. Edit `v1/*.proto` and/or `pkg/`.
2. Run `./scripts/generate.sh` (needs the exact pinned buf version — the script
   tells you what to install — and pnpm).
3. Commit sources **and** the regenerated `gen/` together, in one commit.
4. PR → CI runs: `buf lint` → `buf breaking` (against the PR base) → full
   regenerate → drift gate (`git add -A && git diff --cached --exit-code`) →
   Python clean-venv install + round-trip smoke → TS build.
5. After merge, tag: `git tag v1.x.y && git push origin v1.x.y`. Tags are the
   releases; consumers bump the tag in their dependency line.

## Hard rules

- **Never hand-edit `gen/`.** Regeneration is the only writer.
- **Never bypass `scripts/generate.sh`** (don't invoke `buf generate` directly
  — the script pins toolchain versions and post-processes Python imports).
- **The v1 proto layout is FROZEN** (files at module root, bare import paths,
  unversioned packages `asimov.io` / `menlo.edge`): the firmware nanopb build
  and every committed consumer compile it that way. buf lint is configured
  around this; do not "fix" the layout.
- **Breaking changes need a new version directory** (`v2/`), never edits to
  v1 field numbers/types/enum values — CI's `buf breaking` enforces it.
- **Version pins move in pairs**: the remote-plugin pin in `buf.gen.yaml` ↔
  the `protobuf>=` floor in `pkg/python/pyproject.toml`; the
  `@bufbuild/protoc-gen-es` devDep ↔ the `@bufbuild/protobuf` peerDep in
  `pkg/ts/package.json`; `BUF_VERSION` in `scripts/generate.sh` ↔ the
  buf-setup version in `.github/workflows/ci.yml`.

## Installing (consumers)

```bash
# Python (pip/uv)
uv add "asimov-protocol @ git+ssh://git@github.com/menloresearch/asimov-protocol@v1.0.0#subdirectory=gen/python"
# TypeScript (pnpm)
pnpm add "menloresearch/asimov-protocol#v1.0.0&path:gen/ts"
```

pnpm ≥10 blocks dependency build scripts by default — the TS package builds its
`dist/` via `prepare`, so consumers must whitelist it once in their
`pnpm-workspace.yaml`:

```yaml
onlyBuiltDependencies:
  - "@menlo/asimov-protocol"
```

## Consumers to keep in mind

- **mono**: pins this repo as the `protocols/asimov` submodule and vendors
  copies at `packages/{py,ts}/asimov-protocol`. mono's legacy `make proto`
  targets depended on the deleted `v1/buf.gen.yaml` — bump mono's submodule
  pin only together with the mono sync PR that replaces them.
- **asimov-edge**: compiles raw `v1/*.proto` (own committed bindings today;
  migrating to the pip package). Unaffected by buf config changes.
- **asimov-firmware**: compiles `v1/*.proto` with nanopb. Raw protoc paths —
  unaffected by buf config changes.

## Branches

`dev` is the working branch (PRs target it); `main` is protected by an
org-level ruleset (required signatures + PR + no force-push).
