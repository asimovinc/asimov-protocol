# gen/ — generated. Do not edit anything in this directory.

Every file under `gen/` (including this one) is produced by
`../scripts/generate.sh` from:

  * `../proto/*.proto`  — the protocol source of truth
  * `../PROTOCOL_VERSION` — the wire version every message carries
  * `../pkg/`        — hand-maintained package scaffolding + curated API files

To change something here, edit those sources and re-run the script. CI
regenerates on every PR and fails on any difference, so hand-edits cannot
merge. See ../CLAUDE.md for the full rules.

Installable packages:
  * `python/` → pip/uv, `#subdirectory=gen/python`; Bazel: `@asimov_protocol//gen:python`
  * `ts/`     → pnpm,  `#…&path:gen/ts`
  * `c/`      → the alert resolver + catalog data, nanopb messages (`c/include/asimov_protocol/`)
                and the nanopb runtime (`c/nanopb/`); Bazel: `@asimov_protocol//gen/c:*`
