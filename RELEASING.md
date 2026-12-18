# Releasing asimov-protocol

The wire contract (`proto/*.proto`) and the packages generated from it (`gen/python`,
`gen/ts`) ship together, from one tag. This page is the ritual, and the rule for changing the
wire (below); `CLAUDE.md` has the generate-and-commit workflow.

## Two different versions

- **The wire version** is the `protocol_version` every `RobotCommand` and `RobotState` carries,
  kept once in `PROTOCOL_VERSION` and generated into each package: `ASIMOV_PROTOCOL_VERSION` in
  C, `asimov_protocol.PROTOCOL_VERSION` in Python, `PROTOCOL_VERSION` in TypeScript. The
  firmware drops a command that states another, and the SDK refuses to connect to a robot
  that states another. The Edge only logs a mismatch.
- **The package version** is what pip and pnpm see: `1.3.0rc1`, declared in three files that
  must agree (`scripts/generate.sh` refuses to regenerate otherwise):
  `pkg/python/pyproject.toml`, `pkg/python/src/asimov_protocol/__init__.py`,
  `pkg/ts/package.json`. `gen/` carries verbatim copies.

A release ties the two: **its MAJOR is the wire version it carries** (`2.x` sends
`protocol_version` 2). `tools/release/bump.py` refuses another MAJOR, and
`protocol-release.yml` and `release.yml` check the wheel. Between releases `main` may already speak the next
wire while its package version is still the last release's.

## Changing the wire

Every part of a robot (firmware, Edge, Manager) is built from one commit of robot, so they speak
one wire, and a program outside the robot (the SDK) refuses a robot of another
`protocol_version`. Nothing needs to speak two wires at once, so the protos have one directory,
and a breaking change raises the number instead of copying the protos.

- **An additive change** (a new field, message or enum value) needs nothing more.
- **A breaking change** (removing, renaming, renumbering or retyping a field, message or enum
  value) raises `PROTOCOL_VERSION` by one, in the same PR as the firmware, Edge, Manager and SDK
  changes that read it. CI builds and tests all of them against the tree.
- **Once per robot release.** After the raise, every breaking change until the next release
  rides on the same number. `scripts/breaking-rules.sh` refuses a second raise, and a number
  below the last release's.
- **CI's rules follow the number.** `buf breaking` against the PR's base uses `FILE` while `PROTOCOL_VERSION` is the last release's (the MAJOR of the highest `protocol/v*` tag in the PR or its base, alphas left out), and `WIRE` once it is one above. A beta or release candidate counts: the first such `protocol/v2.*` tag, `2.0.0rc1` included, freezes protocol 2, and a later break needs 3. An alpha (`2.0.0a1`) does not: it publishes protocol 2 for testing while protocol 2 may still break, so only install one on purpose (`pip install asimov-protocol==2.0.0a1`). A robot release can't pair with an alpha either (`tools/release/check-release.sh`), nor can an SDK release name one as its Protocol floor (`tools/release/bump.py`), so robots and the published SDK only ship a frozen wire.
- **Under `WIRE`** a field may go if its number is `reserved`, and a field that changes type
  takes a new number, so each commit stays readable by the one before it. CI refuses a type
  change an older reader would misparse (`uint32` to `string`). buf lets a change it calls
  wire-compatible through (`uint32` to `bool`, `int32` to `uint32`, `string` to `bytes`), though
  an older reader then sees another value: review catches those. The alert catalog's history
  check applies either way.
- **The version fields never move**: `RobotCommand` field 8 and `RobotState` field 24, both
  `uint32` (`tests/test_protocol_version.py` and the C round-trip test pin them). A reader of any
  version must find the number to tell that the other side speaks another.
- **Until the release**, two builds of `main` can both say the raised number and still differ.
  Put both boards of a robot on one build.
- **The previous wire gets no new release.** Releases are cut from `main` only, and once `main`
  speaks the raised number, a release of the old MAJOR would carry the new wire. So robots on
  the previous wire keep its last release (v0.2.x keeps `1.3.0rc4`).

## The number

`MAJOR.MINOR.PATCH`, and every part means something specific here:

| Part | Bump when | Example |
|---|---|---|
| MAJOR | the wire version rose since the last release: MAJOR is `PROTOCOL_VERSION` | `1.3.0` → `2.0.0` |
| MINOR | an additive schema change: new field, message or enum value (`buf breaking` passes) | `1.1.0` → `1.2.0` |
| PATCH | no schema change: regenerated code, toolchain pin, packaging, docs | `1.1.0` → `1.1.1` |

**Pre-releases use PEP 440 spelling: `1.3.0rc1`.** No hyphen, no dot before `rc`; the
publish workflow compares the string with the tag byte for byte. pip and uv skip an rc
unless asked (`pip install --pre asimov-protocol`, or a pin `==1.3.0rc1`), which is the
point: consumers who did not opt in never see it. `.dev` is not used here: `main` carries
the last released version, not the next one. (The TypeScript package under `gen/ts` carries
the same string; it is consumed from git tags, not published to npm, and `tsc` does not
care. Should it ever be published, npm would want `1.3.0-rc.1`, and that is the day to
revisit.)

So `main` carries the **last released** version, not the next one. The version only moves in
the release PR.

## The ritual

This directory is `protocol/` of Menlo's robot repository; asimovinc/asimov-protocol is its mirror. Releases are decided in robot and published from the mirror.

1. **Release PR.** Run the `prepare-release` workflow in robot (Actions → prepare-release →
   package `protocol`, version `2.0.0rc1`), or
   `gh workflow run prepare-release.yml -R asimovinc/robot -f package=protocol -f version=2.0.0rc1`.
   It bumps the three declarations together, regenerates `gen/`, and opens the PR. It refuses a
   version that is not above the current one, already tagged or already on PyPI. Merge. By hand,
   the same edit is `tools/release/bump.py protocol 2.0.0rc1` and `./scripts/generate-docker.sh`
   (or push without regenerating: CI's drift gate appends the `gen: regenerate …` commit).
2. **Tag the merge commit in robot** with `protocol/v` + the exact version, annotated, and push:

   ```bash
   git switch main && git pull --ff-only
   git tag -a protocol/v2.0.0rc1 -m "asimov-protocol 2.0.0rc1" && git push origin protocol/v2.0.0rc1
   ```

3. Robot's `protocol-release.yml` refuses a tag that is not on `main`, runs the CI checks on the tagged tree, builds `gen/python`, refuses if the tag and the package version differ, twine-checks, then waits for the `pypi` environment's reviewer. Approve; it waits for the mirror to hold that tree, tags the mirrored commit `v2.0.0rc1` on asimov-protocol, then waits for the mirror's release run (step 4) and fails if that run fails. The release is done when robot's run is green.
4. That tag runs asimov-protocol's own `.github/workflows/release.yml`: it builds `gen/python` from the public tree, checks the version and wire MAJOR again, uploads `asimov-protocol` to PyPI, checks PyPI holds exactly those files, and publishes the GitHub Release. (The TypeScript package and the C artifacts are consumed from that tag.) The tag comes before the upload and never moves, so if this run fails the tag exists without a package: fix the cause (the PyPI trusted publisher, the `pypi` environment, a workflow error), re-run the failed jobs of that run on asimov-protocol (a file PyPI already has is compared, not uploaded again), then re-run the failed job in robot.
5. Consumers release: edge, manager and firmware already build this in-tree Protocol. The SDK
   release names this published PyPI release (prepare-release's `protocol_version` input), which
   moves `sdk/pyproject.toml` and `sdk/uv.lock` to it before the SDK mirror advances. With a new
   MAJOR the SDK's bound moves too, and `bump.py` requires the SDK to speak that wire
   (`asimovinc.asimov.robots.PROTOCOL_VERSION`).

Tags never move and PyPI never accepts a version twice. A mistake gets a new PATCH.

## What stops a wrong release

Releases are tagged on robot `main`; there are no release branches. The **`pypi` environment** in robot (one required reviewer) and the **ancestry check** in `protocol-release.yml` (the tagged commit is on `main`'s first-parent line) make a wrong release impossible rather than merely discouraged. On asimov-protocol only the mirror App writes `main` and creates `v*` tags, and its `pypi` environment deploys from `v*` tags only.

## Dry run

Locally:

```bash
(cd gen/python && uv build && uvx twine check dist/*)
```

## Authentication

There is no PyPI token. The publish job of asimov-protocol's `release.yml` holds `id-token: write`; GitHub mints a short-lived OIDC token for the run and PyPI exchanges it for a 15-minute upload token because a *trusted publisher* rule on the project says: owner `asimovinc`, repo `asimov-protocol`, workflow `release.yml`, environment `pypi`. So PyPI records the public repository as the source. The human gate is the reviewer on robot's `pypi` environment, before the mirror is tagged; robot itself holds no PyPI credential.
