# pkg/ — hand-maintained package sources

The **editable half** of every consumer package. The `c/`, `python/`, and `ts/`
directories hold language-native package structure and resolver behavior that
humans review and maintain. `scripts/generate.sh` copies those directories
verbatim into `gen/`, then adds protobuf bindings and catalog data generated
from `v1/` and `pkg/alerts/`.

This split keeps maintained behavior reviewable without pretending generated
protobuf and catalog rows are source. To change packaging or public API, edit
it here and regenerate. Never edit the copies under `gen/`; CI rebuilds them
and rejects drift.

```
pkg/
├── alerts/
│   ├── catalog.json            # severity-owned slots + error_flags bit layout
│   ├── schema.mjs              # validates IDs, tiers, reservations, and latch bits
│   └── generate.mjs            # emits matching C/Python/TS catalog data
├── c/                          → copied into gen/c/
│   ├── BUILD.bazel             # joins maintained logic + generated rows
│   ├── README.md               # C consumer and ownership guide
│   ├── alert_catalog.c         # language-native resolver implementation
│   └── include/asimov_protocol/
│       └── alert_catalog.h     # maintained public C API
├── python/                     → copied into gen/python/
│   ├── pyproject.toml          # package metadata; protobuf floor MUST match
│   │                           #   the gencode pin in buf.gen.yaml (see CLAUDE.md)
│   ├── README.md               # the installable package's own README
│   └── src/asimov_protocol/
│       ├── alerts.py           # language-native active-alert lookup API
│       ├── error_flags.py      # critical-only sticky error_flags decoder
│       └── __init__.py         # curated top-level API (+ __version__)
└── ts/                         → copied into gen/ts/
    ├── package.json            # name/version/exports; protoc-gen-es devDep pin
    ├── pnpm-lock.yaml          # pins the exact codegen plugin generate.sh uses
    ├── tsconfig.json
    ├── README.md               # the installable package's own README
    └── src/
        ├── alerts.ts           # language-native active-alert lookup API
        ├── error_flags.ts      # critical-only sticky errorFlags decoder
        ├── index.ts            # curated public API (re-exports ./v1)
        └── v1/index.ts         # curated per-module re-exports + convenience
                                #   types — generate.sh ASSERTS this exports
                                #   every generated *_pb.ts module
```

What does NOT live here: generated protobuf modules (`*_pb2.py`, `*_pb.ts`),
generated catalog data (`_alert_catalog.py`, `_alert_catalog.generated.ts`,
`alert_catalog*.generated.{h,c}`), the Python `v1/__init__.py`, `py.typed`,
and `gen/README.md`. Those are produced by the generator itself.

Rules of thumb:

- Bump the version? Change it in THREE places together — `python/pyproject.toml`,
  `ts/package.json`, `python/src/asimov_protocol/__init__.py` — generate.sh
  asserts they agree (tags are immutable, so mismatches must die pre-tag).
- Added a proto file? Add its `export * as …` line to `ts/src/v1/index.ts`
  (generate.sh errors if you forget; Python auto-exports).
- After ANY edit here: `./scripts/generate-docker.sh`, then commit this change
  and the regenerated `gen/` (separate commits — see CLAUDE.md workflow).
