# Asimov alert catalog

`catalog.json` is the canonical vocabulary for every alert ID carried across
the Firmware/Edge/Manager boundary. It explicitly assigns or reserves all 48
slots: critical `0..15`, warning `16..31`, and info `32..47`.

`scripts/generate.sh` validates the catalog and emits:

- Python and TypeScript lookup APIs for `RobotState.active_alerts`;
- the existing critical-only `RobotState.error_flags` decoder APIs; and
- a Bazel `//proto/gen/c:alert_catalog` target exposing the generated C header,
  consumed by Firmware for `AlertId_E` and `AlertSeverity_E`.

Protocol owns the wire-visible ID, severity, reservation, stable identity, and
operator copy. Firmware still owns the conditions, thresholds, debounce,
metadata, and safety behavior behind each alert.
