# Releasing asimov-protocol

The wire contract (`v1/*.proto`) and the packages generated from it (`gen/python`,
`gen/ts`) ship together, from one tag. This page is the ritual; the rules that protect the
wire itself are in `CLAUDE.md`.

## Two different versions

- **The wire version** is the proto directory (`v1/`) and the `protocol_version` integer
  the robot reports. It changes only for a breaking wire change, which is a new directory
  (`v2/`), never an edit to `v1/`. Consumers check it at connect time.
- **The package version** is what pip and pnpm see: `1.2.1`, declared in three files that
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

**Finals only, no pre-release suffixes, no `.dev`.** The Python package would accept
`1.2.0rc1` (PEP 440) but `pkg/ts/package.json` would not: npm's semver spells the same
thing `1.2.0-rc.1`, and the three-way equality check in `generate.sh` cannot hold for both.
It is not worth a second spelling. A schema change that needs testing on edge, firmware
or the SDK before consumers pin it is tested from git, which every consumer already knows
how to do:

```bash
uv add "asimov-protocol @ git+https://github.com/menloresearch/asimov-protocol@<sha>#subdirectory=gen/python"
```

So `main` carries the **last released** version, not the next one. The version only moves in
the release PR.

## The ritual

1. **Release PR.** Bump the three declarations together (they must be identical strings),
   run `./scripts/generate-docker.sh`, commit the source change and then the
   `gen: regenerate …` commit, as for any change. Merge. CI's drift gate proves `gen/` is
   honest.
2. **Tag the merge commit** with `v` + the exact version, and push the tag:

   ```bash
   git switch main && git pull --ff-only
   git tag v1.2.0 && git push origin v1.2.0
   ```

3. `publish-python.yml` refuses a tag that is not on `main`, builds `gen/python`, refuses
   if the tag and the pyproject version differ, twine-checks, then waits for the `pypi`
   environment's reviewer. Approve; it uploads
   `asimov-protocol` to PyPI. (The TypeScript package is still consumed from the git tag.)
4. Consumers bump: edge and manager change their dependency line to the new version; the SDK
   re-vendors with `make vendor-protocol REF=v1.2.0`.

Tags never move and PyPI never accepts a version twice. A mistake gets a new PATCH.

## What stops a wrong release

Releases are tagged on `main`; there are no release branches. Three things make a wrong
release impossible rather than merely discouraged: a **tag ruleset** on `v*` (only
maintainers may create these tags, nobody may move or delete one), the **`pypi`
environment** (deployments from tags `v*` only, one required reviewer), and the
**ancestry check** in `publish-python.yml` (the tagged commit must be reachable from
`main`).

## Dry run

`workflow_dispatch` on `publish-python.yml` runs the build job only. Locally:

```bash
(cd gen/python && uv build && uvx twine check dist/*)
```

## Authentication

There is no PyPI token. The publish job holds `id-token: write`; GitHub mints a short-lived
OIDC token for the run and PyPI exchanges it for a 15-minute upload token because a
*trusted publisher* rule on the project says: owner `menloresearch`, repo `asimov-protocol`,
workflow `publish-python.yml`, environment `pypi`. The `pypi` environment's required
reviewer is the human gate.
