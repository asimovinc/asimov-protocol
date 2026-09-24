# Asimov Protocol C package

The hand-maintained C package surface lives in `pkg/c/`. The generation flow
copies that surface verbatim to `gen/c/`, then adds catalog data derived from
`pkg/alerts/catalog.json`. This README is copied with it, so the following file
names describe both trees:

- `include/asimov_protocol/alert_catalog.h` owns the public resolver API;
- `alert_catalog.c` owns the resolver behavior;
- `BUILD.bazel` assembles the maintained implementation with generated data;
- `alert_catalog.generated.h` provides generated IDs, severities, and layout
  constants;
- `alert_catalog_data.generated.{h,c}` contains the private row-shaped catalog
  consumed by `alert_catalog.c`.

The generated C package is intentionally a Firmware-workspace component, not a
standalone Bazel workspace. Firmware mounts this repository as `proto/`, which
is what makes both the public header's `proto/gen/c/...` protobuf include and
the BUILD target's `//:asimov_proto_gen` dependency resolve. In that consumer
workspace, Firmware includes the public header and depends on the generated
Bazel target:

```c
#include "asimov_protocol/alert_catalog.h"
```

```text
//proto/gen/c:alert_catalog
```

Edit maintained files under `pkg/c/`, never their generated copies under
`gen/c/`. Change alert IDs, severities, descriptions, or error-flag mappings in
`pkg/alerts/`, then run `./scripts/generate-docker.sh`.
