# Asimov Protocol

Protocol Buffer definitions for the Asimov robot communication protocol — **and
the generated, ready-to-install language packages built from them**. The protos
are the source of truth; everything under `gen/` is committed generated output
that CI guarantees can never drift (every PR regenerates and diffs).

## Structure

```
asimov-protocol/
├── buf.yaml            # buf workspace (lint, breaking-change rules)
├── buf.gen.yaml        # codegen config (pinned plugin versions)
├── buf.gen.nanopb.yaml # the nanopb C template (the four files the firmware compiles)
├── MODULE.bazel        # the directory as a Bazel module (consumed by path by the firmware)
├── v1/                 # protocol v1 — the .proto SOURCES OF TRUTH
│   ├── asimov_common.proto      # shared enums/types (robot ↔ firmware)
│   ├── asimov_state.proto       # robot state
│   ├── asimov_command.proto     # robot commands
│   ├── edge.proto               # Edge state, events, and command results
│   ├── asimov_diagnostics.proto # diagnostics
│   ├── edge_cloud.proto         # edge ↔ cloud
│   ├── edge_eol.proto           # end-of-line / calibration
│   └── nanopb.proto             # nanopb options (embedded firmware)
├── pkg/                # HAND-MAINTAINED package scaffolding + curated API
│   ├── alerts/         #   alert catalog, schema validation, and generators
│   ├── c/              #   resolver implementation, public header, and README
│   ├── python/         #   resolver modules, pyproject, README, package __init__
│   └── ts/             #   resolver modules, package.json, curated exports
├── gen/                # GENERATED consumer packages; never edit directly
│   ├── c/              #   pkg/c + generated catalog data + v1/ nanopb C (+ BUILD targets)
│   ├── python/         #   pkg/python + generated protobuf/catalog modules
│   └── ts/             #   pkg/ts + generated protobuf/catalog modules
├── scripts/generate.sh        # the ONLY writer of gen/
├── scripts/generate-docker.sh # ← recommended: generate.sh in the pinned container
├── Dockerfile          # the toolchain image (shared by clients + CI)
└── CLAUDE.md           # the agent rulebook (AGENTS.md points here)
```

## Installing the packages

**Python** is published to PyPI as [`asimov-protocol`](https://pypi.org/project/asimov-protocol/)
on every release (see `RELEASING.md`):

```bash
uv add asimov-protocol
# or pin an unreleased commit / tag straight from git:
pip install "asimov-protocol @ git+https://github.com/menloresearch/asimov-protocol@v1.3.0rc1#subdirectory=gen/python"
```

**TypeScript** (pnpm):

```bash
pnpm add "menloresearch/asimov-protocol#v1.0.0&path:gen/ts"
```

**C, with Bazel** (the firmware: `MODULE.bazel` makes this directory the module
`asimov_protocol`, consumed by path):

```c
#include "asimov_protocol/alert_catalog.h"            // @asimov_protocol//gen/c:alert_catalog
#include "asimov_protocol/v1/asimov_command.pb.h"     // @asimov_protocol//gen/c:v1 (nanopb)
```

`gen/c/v1/*.pb.{c,h}` are the v1 messages as nanopb C, generated and committed like
the Python and TypeScript packages, with the matching nanopb runtime vendored in
`gen/c/nanopb/`. Nothing is generated at a consumer's build time.

The catalog is the source of truth for all 48 wire-visible alert slots. Each
language package keeps its resolver logic under `pkg/{c,python,ts}` and receives
generated IDs plus row-shaped catalog data during generation. A separate
Firmware consumer change will replace its legacy duplicate ID/severity types
before adopting the C resolver; Edge and Manager can then resolve the same data
with the matching Python and TypeScript APIs.

pnpm ≥10 blocks dependency build scripts by default; the package builds its
`dist/` via `prepare` on install, so whitelist it once in your
`pnpm-workspace.yaml`:

```yaml
onlyBuiltDependencies:
  - "@menlo/asimov-protocol"
```

Then:

```python
from asimov_protocol.v1 import asimov_command_pb2, asimov_common_pb2
cmd = asimov_command_pb2.RobotCommand()
cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
```

```ts
import { asimovIo, asimovIoCommon } from "@menlo/asimov-protocol/v1";
```

In the `mono` repo, keep using the in-repo copies (`packages/py/asimov-protocol`,
`packages/ts/asimov-protocol`) — they are synced from this repo's committed
output via the `protocols/asimov` submodule pin.

## Changing the protocol

1. Edit `v1/*.proto` (protocol) and/or `pkg/` (scaffolding, curated API), and
   **commit the source change on its own** — no generated files in it.
2. Run `./scripts/generate-docker.sh` — generation inside the pinned toolchain
   container (zero local setup, identical to CI). Or `./scripts/generate.sh`
   directly if you have the pinned buf + pnpm. Rebuilds `gen/` from scratch.
3. Commit the regenerated `gen/` as a **separate second commit**
   (`gen: regenerate for <source commit>`) — reviewers see the human change
   and the machine output apart. Both commits go in the same PR (CI checks
   the PR head).
4. Open a PR. CI runs everything through the same Docker image clients use:
   `buf lint`, `buf breaking` against the base branch, a full regenerate +
   drift gate (fails if you forgot step 2/3), a Python install/round-trip
   smoke, and a TypeScript build. See CLAUDE.md for the step-by-step
   generation flow.
5. Releases are cut in robot (`RELEASING.md`): `prepare-release` opens the
   version PR, then a `protocol/v1.x.y` tag on its merge. The tag must equal the
   version in `pkg/python/pyproject.toml`; robot's `protocol-release.yml` checks that, builds `gen/python` and uploads it to PyPI via
   trusted publishing (the `pypi` environment). Consumers upgrade by bumping
   the version in their dependency line. Which number to pick (candidates are
   `1.3.0rc1`, PEP 440 spelling): `RELEASING.md`.

**Never hand-edit anything under `gen/`** — it is 100% script-produced
(generated code and verbatim copies of `pkg/`), and the drift gate rejects any
difference. The maintained package surfaces live in `pkg/c`, `pkg/python`, and
`pkg/ts`; edit them there and regenerate. `pkg/README.md` documents the exact
source/generated ownership boundary.

## Versioning

Protocol versions are directories (`v1/`, `v2/`, …).

Create a new version (`v2/`) only for **breaking changes**: removing/renaming
fields or messages, changing field types or numbers, changing enum values.
Additive changes (new fields, messages, enums) stay in the current version —
protobuf is backward compatible. CI's `buf breaking` check enforces this on
every PR.

To add a version: copy `v1/` to `v2/`, make the breaking changes there, add the
module to `buf.yaml` + outputs to `buf.gen.yaml`, regenerate, and migrate
consumers on their own schedule.

## Dependencies

The protocol uses [nanopb](https://github.com/nanopb/nanopb) options
(`max_count`, `max_size`) for embedded firmware constraints — `nanopb.proto`
carries those definitions. The v1 file layout (bare import paths, unversioned
packages) is **frozen** for firmware/nanopb compatibility; buf lint is
configured accordingly.

## Consumers

- **mono**: `packages/py/asimov-protocol`, `packages/ts/asimov-protocol`
  (synced copies), `protocols/asimov` (submodule pin of this repo).
  ⚠ mono's legacy `make proto` targets in those packages ran buf against the
  old `v1/buf.gen.yaml` this repo no longer ships — they are superseded by the
  sync-from-submodule flow. **Bump mono's submodule pin only together with the
  mono sync PR** that replaces those Makefile targets.
- **asimov-edge**: `src/edge/generated` (its own committed bindings today;
  migrating to the pip package). Compiles raw `v1/*.proto` — unaffected by the
  buf config changes.
- **asimov-firmware**: compiles `v1/*.proto` with nanopb — raw protoc paths,
  unaffected by the buf config changes.
