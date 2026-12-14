# scripts/ — the generation entrypoints

Two scripts, one job: rebuild `gen/` (the committed C, Python, and TypeScript
consumer packages) from `proto/*.proto` + `pkg/`. They are the ONLY writers of
`gen/`.
(A third, `ci-push-regen.sh`, is CI-only: it pushes the auto-fix regeneration
commit as a GitHub-SIGNED commit via the `createCommitOnBranch` API — see the
drift-gate step in `.github/workflows/ci.yml`.)

## generate-docker.sh ← use this one

Runs `generate.sh` inside the pinned toolchain container (see `../Dockerfile`).
Zero local setup — no buf, no pnpm, no node — and the exact environment CI
verifies with:

```bash
./scripts/generate-docker.sh            # regenerate gen/
FORCE=1 ./scripts/generate-docker.sh    # discard uncommitted gen/ edits first
```

Details it handles for you: runs the container as YOUR user (generated files
keep your ownership), gives pnpm a store outside the repo mount (a bind mount
is a different filesystem, and pnpm's fallback would drop `.pnpm-store/` into
the repo), and lets git read the mounted repo (safe.directory).

## generate.sh — the actual generator

What it does, in order (the "generation flow" — same list as CLAUDE.md):

1. **Guard**: refuses to run if `gen/` has uncommitted changes (`FORCE=1`
   overrides) — hand-edits there are always a mistake, but silently
   destroying them would be worse.
2. **`rm -rf gen/`** — clean slate so deletions in protos/`pkg/` propagate.
3. **Copy `pkg/{c,python,ts}` → `gen/`** verbatim (package structure,
   language-native resolver logic, and curated API files).
4. **Alert catalog generation** — checks `pkg/alerts/catalog.json` and emits
   matching C/Python/TS alert codes and catalog rows.
5. **Pinned plugin install** (`pnpm install --frozen-lockfile` in `gen/ts`) —
   the exact `protoc-gen-es` from the lockfile.
6. **`buf generate`** — Python/`.pyi` via version+revision-pinned REMOTE
   plugins (machine-independent bytes), TS via the local protoc-gen-es.
7. **Python import rewrite** — protoc's bare sibling imports → relative
   (`from . import x_pb2`), so no `sys.path` tricks.
8. **Append generated protobuf exports to the Python package initializer** and add `py.typed`.
9. **Emit `gen/README.md`** (the do-not-edit guide, itself generated).
10. **Assertions**: curated TS index exports every generated module; version
   agrees across pyproject / package.json / `__version__`. Exit 1 on any miss.

Deterministic by construction — same inputs give the same bytes on any
machine (buf exact-pinned, remote plugins pinned by version+revision,
protoc-gen-es lockfile-pinned, `LC_ALL=C`). CI re-runs this and byte-diffs;
see `.github/workflows/ci.yml`.

Direct use requires the pinned buf version (the script tells you what to
install), Node, and pnpm — the docker wrapper needs none of them.
