# Asimov Protocol C package

The hand-maintained C package surface lives in `pkg/c/`. The generation flow
copies that surface verbatim to `gen/c/`, then adds catalog data derived from
`pkg/alerts/catalog.json`. This README is copied with it, so the following file
names describe both trees:

- `include/asimov_protocol/alert_catalog.h` owns the public resolver API;
- `alert_catalog.c` owns the resolver behavior;
- generated `BUILD.bazel` assembles the maintained implementation with the
  catalog rows that exist only under `gen/c/`;
- `alert_catalog.generated.h` provides generated IDs, severities, and layout
  constants;
- `alert_catalog_data.generated.{h,c}` contains the private row-shaped catalog
  consumed by `alert_catalog.c`.

The generated C package is a self-contained alert-catalog library. It does not
depend on nanopb or a generated protobuf `Alert` type. A separate Firmware
consumer migration will replace Firmware's duplicate alert vocabulary before
depending on this package's generated target. If that migration keeps
Firmware's existing `proto/` repository mount, the target resolves as:

```text
//proto/gen/c:alert_catalog
```

Include the public API:

```c
#include "asimov_protocol/alert_catalog.h"
```

Firmware currently declares the same `AlertId_E`, `AlertSeverity_E`,
`ALERT_*`, and `ALERT_COUNT` vocabulary in `source/lib/alert_types.h`. Adopting
this package is therefore an atomic consumer migration: remove those duplicate
declarations before including this header, and retain or relocate only the
Firmware-owned metadata/helpers that are not part of Protocol. Do not include
both vocabularies in one translation unit.

Use `AlertId_E` for named catalog IDs. Pass the protobuf's raw `uint32_t`
`Alert.id` to the lookup so an unknown future ID cannot be truncated by a
short-enum build before it reaches the range check:

```c
const AlertId_E id = ALERT_BMS_LOW_SOC;
const char* known = get_alert_definition((uint32_t)id);
const char* from_wire = get_alert_definition(alert.id);
```

Decode the firmware's critical-only sticky safety-fault word separately. The
caller owns the report storage so Firmware can choose its stack/static owner:

```c
ErrorReport_S report;
get_error_report(robot_state.error_flags, &report);

for (size_t i = 0; i < report.faults_count; ++i) {
    const SafetyFault_S* fault = &report.faults[i];
    if (fault->has_alert_id) {
        /* fault->alert_id is a valid AlertId_E. */
    }
}
```

`has_alert_id` is C's explicit equivalent of Python `None` and TypeScript
`null`. It is false only when an unexpected or future `error_flags` bit has no
critical alert mapping; warning and info alerts use `active_alerts` instead.
The `_E` and `_S` suffixes follow Firmware's enum/struct naming convention.
`UINT32_C(...)` is the standard `<stdint.h>` macro used by generated masks. It
gives the literal an unsigned 32-bit type *before* a left shift, so masks for
high `error_flags` bits—including bit 31—remain defined even on targets where
a plain literal would otherwise use a signed or narrower integer type.

Edit maintained files under `pkg/c/`, never their generated copies under
`gen/c/`. Change alert IDs, severities, descriptions, or error-flag mappings in
`pkg/alerts/`, then run `./scripts/generate-docker.sh`.
