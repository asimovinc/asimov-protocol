# Asimov alert catalog

`catalog.json` is the canonical vocabulary for every alert ID carried across
the Firmware/Edge/Manager boundary. Its named severity sections explicitly
assign or reserve all 48 slots: critical `0..15`, warning `16..31`, and info
`32..47`. Each alert inherits severity from its section instead of repeating
that property on every slot.

`error_flags_layout` separately records the irreducible mapping for the sticky
`RobotState.error_flags` word: the DAMP latch bit and the first critical-alert
bit. The schema fixes the protobuf word width at 32 bits and each severity at
16 slots, then validates that the critical section fits after the latch bit.

`scripts/generate.sh` validates the catalog and emits:

- C, Python, and TypeScript symbolic IDs plus row-shaped catalog data;
- language-native `get_alert_definition` APIs, maintained in
  `pkg/{c,python,ts}`, that return one catalog description without copying or
  rewriting a protobuf `Alert`;
- matching `get_error_report` APIs for the critical-only sticky safety word;
- a generated `gen/c:alert_catalog` Bazel target for the separate Firmware
  consumer migration.

The generated C catalog stores every alert as one
`AlertCatalogEntry_S { alert_id, severity, description }` row and every safety
bit as one `ErrorFlagCatalogEntry_S` row. Fields that describe one definition
must stay together; do not split them into parallel arrays.

Protocol owns the wire-visible ID, severity, reserved-slot meaning, and
description. Firmware emits the canonical severity and still owns the
conditions, thresholds, debounce, metadata, and safety behavior behind each
alert.
