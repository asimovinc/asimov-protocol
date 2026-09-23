# Asimov Protocol C package

This directory is the hand-maintained C package surface. The generation flow
copies it verbatim to `gen/c/`, then adds catalog data derived from
`pkg/alerts/catalog.json`:

- `include/asimov_protocol/alert_catalog.h` owns the public resolver API;
- `alert_catalog.c` owns the resolver behavior;
- `BUILD.bazel` assembles the maintained implementation with generated data;
- `alert_catalog.generated.h` provides generated IDs, severities, and layout
  constants;
- `alert_catalog_data.generated.{h,c}` contains the private row-shaped catalog
  consumed by `alert_catalog.c`.

Firmware includes the maintained public header and depends on the generated
Bazel target:

```c
#include "asimov_protocol/alert_catalog.h"
```

```text
//proto/gen/c:alert_catalog
```

Edit files here, never their copies under `gen/c/`. Change alert IDs,
severities, descriptions, or error-flag mappings in `pkg/alerts/`, then run
`./scripts/generate-docker.sh`.
