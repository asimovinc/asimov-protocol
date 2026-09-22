# Asimov alert catalog

`catalog.json` is the canonical vocabulary for every alert ID carried across
the Firmware/Edge/Manager boundary. Its named severity sections explicitly
assign or reserve all 48 slots: critical `0..15`, warning `16..31`, and info
`32..47`. Each alert inherits severity from its section instead of repeating
that property on every slot.

`error_flags_layout` separately records the irreducible mapping for the sticky
`RobotState.error_flags` word: the DAMP latch bit and the first critical-alert
bit. The uint32 width comes from the protobuf field, and the critical slot count
comes from the catalog section.

`scripts/generate.sh` validates the catalog and emits:

- Python and TypeScript symbolic IDs plus tolerant lookup APIs for
  `RobotState.active_alerts`;
- the existing critical-only `RobotState.error_flags` decoder APIs; and
- a Bazel `//proto/gen/c:alert_catalog` target exposing the generated C header,
  consumed by Firmware for `AlertId_E` and `AlertSeverity_E`.

Protocol owns the wire-visible ID, severity, reservation, stable identity, and
operator copy. Firmware still owns the conditions, thresholds, debounce,
metadata, and safety behavior behind each alert.
