# Asimov Protocol C package

The hand-maintained C package surface lives in `pkg/c/`. The generation flow
copies that surface verbatim to `gen/c/`, then adds catalog data derived from
`pkg/alerts/catalog.json`. This README is copied with it, so the following file
names describe both trees:

- `include/asimov_protocol/alert_catalog.h` is the public API: the types of a
  catalog entry and the lookup functions;
- `alert_catalog.c` is the lookup;
- `alert_catalog.generated.h` has the generated names: the alerts
  (`AlertId_E`), their codes (`ALERT_CODE_*`), the severities, the kinds of
  part, the bit of each named part, and the reasons (`ALERT_WHY_*`);
- `alert_catalog_data.generated.{h,c}` is the catalog as rows, read by
  `alert_catalog.c` only;
- `BUILD.bazel` (copied verbatim) declares the Bazel targets: `alert_catalog`,
  `nanopb` (the runtime vendored in `nanopb/`, see its README) and `messages` (the
  nanopb C generated next to the public headers in `include/asimov_protocol/`).

The alert catalog is a self-contained library: it does not depend on nanopb or
on a generated protobuf type. The firmware depends on it, and on the
messages, through the module `asimov_protocol` (`../../MODULE.bazel`):

```text
@asimov_protocol//gen/c:alert_catalog
@asimov_protocol//gen/c:messages
```

Include the public API:

```c
#include "asimov_protocol/alert_catalog.h"
```

An alert has two numbers in C, and they are not the same:

| | Example | What it is |
|---|---|---|
| its code | `ALERT_CODE_MOTOR_SILENT`, 1003 | The number on the wire (`AlertCondition.code`). It never changes. |
| its constant | `ALERT_MOTOR_SILENT`, of `AlertId_E` | The alert's row in the catalog table, counted from 0 in order of code. A program that raises alerts indexes its own tables with it. It changes when an alert with a lower code is added, so it is never sent, stored or compared with a code. |

A reader of the wire looks an alert up by its code:

```c
const AlertCatalogEntry_S* definition = get_alert_definition(condition.code);
if (definition == NULL) {
    /* A code this catalog does not have. */
    return;
}
/* definition->name "MOTOR_OVERTEMP", definition->title "A motor overheated.",
 * definition->reading_unit "°C" (NULL when the alert carries no reading),
 * definition->parts ALERT_PARTS_MOTOR: bit n of condition.parts is motor n. */

const AlertReasonEntry_S* reason = get_alert_reason(definition, condition.why);
if (reason != NULL) {
    /* reason->name "MEASURED", reason->text "Its temperature is over the limit." */
}
```

A producer holds an alert by its constant and takes the code to send from the
catalog:

```c
condition.code = get_alert_definition_by_id(ALERT_MOTOR_SILENT)->code;   /* 1003 */
```

It names a reason by its generated constant, such as
`ALERT_WHY_MOTOR_OVERTEMP_MEASURED`, and the bit of a named part likewise
(`ALERT_THREAD_WATCHDOG`, `ALERT_BATTERY_PROTECTION_SHORT_CIRCUIT`).

The C catalog carries what a firmware logs: names, titles, units and reasons.
The advice for the user (`check`) is in the Python and TypeScript packages only.
The `_E` and `_S` suffixes follow the firmware's naming of enums and structs.

Edit the maintained files under `pkg/c/`, never their copies under `gen/c/`.
Change alerts in `pkg/alerts/catalog.json` and messages in `proto/*.proto`, then
run `./scripts/generate-docker.sh`.
