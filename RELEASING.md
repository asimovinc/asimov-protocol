# Releasing asimov-protocol

The wire contract (`v1/*.proto`) and the packages generated from it (`gen/python`,
`gen/ts`) ship together, from one tag. This page is the ritual; the rules that protect the
wire itself are in `CLAUDE.md`.

## Two different versions

- **The wire version** is the proto directory (`v1/`) and the `protocol_version` integer
  the robot reports. It changes only for a breaking wire change, which is a new directory
  (`v2/`), never an edit to `v1/`. Consumers check it at connect time.
- **The package version** is what pip and pnpm see: `1.3.0rc1`, declared in three files that
  must agree (`scripts/generate.sh` refuses to regenerate otherwise):
  `pkg/python/pyproject.toml`, `pkg/python/src/asimov_protocol/__init__.py`,
  `pkg/ts/package.json`. `gen/` carries verbatim copies.

## The number

`MAJOR.MINOR.PATCH`, and every part means something specific here:

| Part | Bump when | Example |
|---|---|---|
| MAJOR | the wire version directory changes (`v1/` → `v2/`) | `1.x` ↔ `v1/`, `2.x` ↔ `v2/` |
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

This directory is `protocol/` of Menlo's robot repository; menloresearch/asimov-protocol is its
mirror. Releases start in robot.

1. **Release PR.** Run the `prepare-release` workflow in robot (Actions → prepare-release →
   package `protocol`, version `1.3.0rc3`), or
   `gh workflow run prepare-release.yml -R menloresearch/robot -f package=protocol -f version=1.3.0rc3`.
   It bumps the three declarations together, regenerates `gen/`, and opens the PR. It refuses a
   version that is not above the current one, already tagged or already on PyPI. Merge. By hand,
   the same edit is `tools/release/bump.py protocol 1.3.0rc3` and `./scripts/generate-docker.sh`
   (or push without regenerating: CI's drift gate appends the `gen: regenerate …` commit).
2. **Tag the merge commit in robot** with `protocol/v` + the exact version, annotated, and push:

   ```bash
   git switch main && git pull --ff-only
   git tag -a protocol/v1.3.0rc3 -m "asimov-protocol 1.3.0rc3" && git push origin protocol/v1.3.0rc3
   ```

3. Robot's `protocol-release.yml` refuses a tag that is not on `main`, runs the CI checks on the
   tagged tree, builds `gen/python`, refuses if the tag and the package version differ,
   twine-checks, then waits for the `pypi` environment's reviewer. Approve; it waits for the
   mirror to hold that tree, uploads `asimov-protocol` to PyPI, tags the mirrored commit
   `v1.3.0rc3` on asimov-protocol and publishes the GitHub Release there. (The TypeScript
   package and the C artifacts are consumed from that tag.)
4. Consumers release: edge, manager and firmware already build this in-tree Protocol. When the
   SDK release is prepared, its required `protocol_version` moves `sdk/pyproject.toml` and
   `sdk/uv.lock` to this published PyPI release before the SDK mirror advances.

Tags never move and PyPI never accepts a version twice. A mistake gets a new PATCH.

## What stops a wrong release

Releases are tagged on robot `main`; there are no release branches. The **`pypi` environment**
(one required reviewer) and the **ancestry check** in `protocol-release.yml` (the tagged commit
is on `main`'s first-parent line) make a wrong release impossible rather than merely
discouraged. On asimov-protocol only the mirror App writes `main` and `v*` tags.

## Dry run

Locally:

```bash
(cd gen/python && uv build && uvx twine check dist/*)
```

## Authentication

There is no PyPI token. The publish job holds `id-token: write`; GitHub mints a short-lived
OIDC token for the run and PyPI exchanges it for a 15-minute upload token because a
*trusted publisher* rule on the project says: owner `menloresearch`, repo `robot`,
workflow `protocol-release.yml`, environment `pypi`. The `pypi` environment's required
reviewer is the human gate.
