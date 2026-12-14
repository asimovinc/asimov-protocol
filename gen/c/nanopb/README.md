# nanopb runtime (vendored)

`pb.h`, `pb_common.*`, `pb_encode.*`, `pb_decode.*` and `LICENSE.txt` are the nanopb
**0.4.9.1** runtime, copied verbatim from
https://github.com/nanopb/nanopb/releases/download/nanopb-0.4.9.1/nanopb-0.4.9.1.tar.gz
(sha256 `882cd8473ad932b24787e676a808e4fb29c12e086d20bcbfbacc66c183094b5c`). zlib licence.

Why vendored: the generated `gen/c/include/asimov_protocol/*.pb.h` carry `PB_PROTO_HEADER_VERSION`, and `pb.h`
refuses a header another nanopb release wrote, so the runtime and the generator must be the
same release. The generator is the `nanopb` wheel pinned in the `Dockerfile`; this directory
is the runtime that matches it, and `scripts/generate.sh` refuses to run when the two versions
differ. Bump both together.

Nothing here is edited. To move to a new nanopb release: replace these files from the
release tarball, bump `NANOPB_VERSION` in the `Dockerfile`, regenerate.
