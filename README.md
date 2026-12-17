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
├── proto/              # the .proto SOURCES OF TRUTH and Buf module root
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
│   ├── c/              #   pkg/c + generated catalog data + nanopb C in include/asimov_protocol/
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
pip install "asimov-protocol @ git+https://github.com/asimovinc/asimov-protocol@v1.3.0rc1#subdirectory=gen/python"
```

**TypeScript** (pnpm):

```bash
pnpm add "asimovinc/asimov-protocol#v1.0.0&path:gen/ts"
```

**C, with Bazel** (the firmware: `MODULE.bazel` makes this directory the module
`asimov_protocol`, consumed by path):

```c
#include "asimov_protocol/alert_catalog.h"            // @asimov_protocol//gen/c:alert_catalog
#include "asimov_protocol/asimov_command.pb.h"        // @asimov_protocol//gen/c:messages
```

`gen/c/include/asimov_protocol/*.pb.{c,h}` are the messages as nanopb C, generated and committed like
the Python and TypeScript packages, with the matching nanopb runtime vendored in
`gen/c/nanopb/`. Nothing is generated at a consumer's build time.

The alert catalog (`pkg/alerts/catalog.json`) is the one list of alerts: for each,
its code on the wire, what it means, which parts it names and what the user can do.
Each language package keeps its lookup functions under `pkg/{c,python,ts}` and gets
the codes and the catalog rows generated.

pnpm ≥10 blocks dependency build scripts by default; the package builds its
`dist/` via `prepare` on install, so whitelist it once in your
`pnpm-workspace.yaml`:

```yaml
onlyBuiltDependencies:
  - "@menlo/asimov-protocol"
```

Then:

```python
from asimov_protocol import asimov_command_pb2, asimov_common_pb2
cmd = asimov_command_pb2.RobotCommand()
cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
```

```ts
import { asimovIo, asimovIoCommon } from "@menlo/asimov-protocol";
```

## Changing the protocol

1. Edit `proto/*.proto` (protocol) and/or `pkg/` (scaffolding, curated API), and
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
5. Releases are cut in robot (`RELEASING.md`): `prepare-release` opens the version PR, then a `protocol/v1.x.y` tag on its merge. The tag must equal the version in `pkg/python/pyproject.toml`; robot's `protocol-release.yml` checks that and, once approved, tags this repository `v1.x.y`. That tag runs `.github/workflows/release.yml` here, which builds `gen/python` and uploads it to PyPI via trusted publishing (the `pypi` environment). Consumers upgrade by bumping the version in their dependency line. Which number to pick (candidates are `1.3.0rc1`, PEP 440 spelling): `RELEASING.md`.

**Never hand-edit anything under `gen/`** — it is 100% script-produced
(generated code and verbatim copies of `pkg/`), and the drift gate rejects any
difference. The maintained package surfaces live in `pkg/c`, `pkg/python`, and
`pkg/ts`; edit them there and regenerate. `pkg/README.md` documents the exact
source/generated ownership boundary.

## Versioning

Every `RobotCommand` and `RobotState` carries the wire version,
`protocol_version`, kept once in `PROTOCOL_VERSION`. Additive changes (new
fields, messages, enum values) leave it alone. A breaking change (removing,
renaming or retyping a field, message or enum value) raises it by one, once per
robot release, in the same PR as the firmware, Edge, Manager and SDK changes:
there are no version directories. A package release's MAJOR is that number.
[RELEASING.md](RELEASING.md) has the rule and what CI checks.

## Dependencies

The protocol uses [nanopb](https://github.com/nanopb/nanopb) options
(`max_count`, `max_size`) for embedded firmware constraints — `nanopb.proto`
carries those definitions. The module-relative file layout (bare import paths, unversioned
packages) is **frozen** for firmware/nanopb compatibility; buf lint is
configured accordingly.

## Consumers

- **The firmware** compiles the committed nanopb C in `gen/c` (this directory is its Bazel
  module `asimov_protocol`, by path). It generates nothing itself.
- **Edge and the Manager** install `gen/python` as a path dependency, so a schema change
  reaches them in the same pull request.
- **The Python SDK** uses the PyPI release.
