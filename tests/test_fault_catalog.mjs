import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  AlertId,
  AlertSeverity,
  resolveAlert,
} from "../gen/ts/dist/alerts.js";
import { resolveErrorFlags } from "../gen/ts/dist/error_flags.js";
import { Alert } from "../gen/ts/dist/v1/asimov_diagnostics_pb.js";
import { validateAlertCatalog } from "../pkg/alerts/schema.mjs";


const clear = resolveErrorFlags(0);
assert.equal(clear.latched, false);
assert.deepEqual(clear.faults, []);

const latchOnly = resolveErrorFlags(1);
const faultOnly = resolveErrorFlags(2);
const latchAndFault = resolveErrorFlags(3);
assert.equal(latchOnly.latched, true);
assert.equal(faultOnly.latched, false);
assert.equal(latchAndFault.latched, true);
assert.deepEqual(latchOnly.faults, []);
assert.deepEqual(faultOnly.faults, latchAndFault.faults);

const fall = resolveErrorFlags(1 + 2 ** (1 + 7));
assert.equal(fall.faults[0].alertId, AlertId.FALL_DETECTED);
assert.equal(fall.faults[0].description, "A fall was detected.");

const combined = resolveErrorFlags(1 + 2 ** (1 + 0) + 2 ** (1 + 4));
assert.deepEqual(
  combined.faults.map((fault) => fault.alertId),
  [AlertId.MOTOR_COMM_LOSS, AlertId.WATCHDOG_TIMEOUT],
);

const reported = new Alert({
  id: AlertId.BMS_LOW_SOC,
  severity: 99,
  value: 19,
  threshold: 20,
  sourceId: 3,
});
const resolved = resolveAlert(reported);
assert.notEqual(resolved.alert, reported);
assert.equal(reported.severity, 99);
assert.equal(resolved.alert.severity, AlertSeverity.Warning);
assert.equal(resolved.alert.value, 19);
assert.equal(resolved.alert.threshold, 20);
assert.equal(resolved.alert.sourceId, 3);
assert.equal(resolved.description, "Battery state of charge is low.");

const reserved = resolveAlert(new Alert({ id: AlertId.RESERVED_CRITICAL_6, severity: 7 }));
assert.equal(reserved.alert.severity, AlertSeverity.Critical);
assert.equal(reserved.description, "Reserved critical alert slot 6.");

const unknown = resolveAlert(new Alert({ id: 48, severity: 7 }));
assert.equal(unknown.alert.severity, 7);
assert.equal(unknown.description, "Unrecognized firmware alert ID 48.");

const futureFault = resolveErrorFlags(1 + 2 ** (1 + 6) + 2 ** 17);
assert.equal(futureFault.faults[0].alertId, AlertId.RESERVED_CRITICAL_6);
assert.equal(futureFault.faults[0].description, "Reserved critical alert slot 6.");
assert.equal(futureFault.faults[1].alertId, null);
assert.equal(
  futureFault.faults[1].description,
  "Unrecognized firmware safety fault (bit 17).",
);

const catalog = JSON.parse(readFileSync(
  new URL("../pkg/alerts/catalog.json", import.meta.url),
  "utf8",
));
const catalogDescriptions = Object.values(catalog.alerts)
  .flatMap((section) => section.alerts)
  .map((alert) => alert.description);
const longestUnknownAlertDescription =
  `Unrecognized firmware alert ID ${2 ** 32 - 1}.`;
const expectedDescriptionBufferSize = Math.max(
  ...catalogDescriptions.map((description) => Buffer.byteLength(description, "utf8")),
  Buffer.byteLength(longestUnknownAlertDescription, "utf8"),
) + 1;
const layout = validateAlertCatalog(catalog);
assert.equal(layout.alerts.length, 48);
assert.deepEqual(layout.alerts.map((alert) => alert.alert_id),
  Array.from({ length: 48 }, (_unused, index) => index));
assert.equal(AlertId.BMS_LOW_SOC, 27);
assert.equal(AlertId.RESERVED_CRITICAL_6, 6);
assert.deepEqual(Object.values(AlertId),
  Array.from({ length: 48 }, (_unused, index) => index));
assert.equal(new Set(Object.values(AlertId)).size, 48);
assert.equal(Object.hasOwn(AlertId, "ALERT_COUNT"), false);
assert.equal(layout.alertsPerSeverity, 16);
assert.equal(layout.criticalAlertCount, 16);
assert.deepEqual(
  layout.criticalAlerts.map((alert) => alert.alert_id),
  Array.from({ length: 16 }, (_unused, index) => index),
);
assert.equal(layout.firstAlertBit, 1);

const invalid = structuredClone(catalog);
invalid.alerts.critical.alerts.splice(15, 1);
assert.throws(
  () => validateAlertCatalog(invalid),
  /critical must explicitly define 16 alert slots/,
);

const reservedName = structuredClone(catalog);
reservedName.alerts.critical.alerts[0].enum_name = "ALERT_RESERVED_CRITICAL_7";
assert.throws(
  () => validateAlertCatalog(reservedName),
  /reserved alert 0 must use its canonical enum name/,
);

const missingDescription = structuredClone(catalog);
missingDescription.alerts.critical.alerts[0].description = "";
assert.throws(
  () => validateAlertCatalog(missingDescription),
  /missing description for ALERT_MOTOR_COMM_LOSS/,
);

const wrongSeverity = structuredClone(catalog);
wrongSeverity.alerts.warning.value = 0;
assert.throws(
  () => validateAlertCatalog(wrongSeverity),
  /invalid warning severity boundary/,
);

const repeatedSeverity = structuredClone(catalog);
repeatedSeverity.alerts.warning.alerts[0].severity = "warning";
assert.throws(
  () => validateAlertCatalog(repeatedSeverity),
  /alert 16 severity belongs to its warning section/,
);

const generatedHeader = readFileSync(
  new URL("../gen/c/include/asimov_protocol/alert_catalog.generated.h", import.meta.url),
  "utf8",
);
const publicHeader = readFileSync(
  new URL("../gen/c/include/asimov_protocol/alert_catalog.h", import.meta.url),
  "utf8",
);
const generatedData = readFileSync(
  new URL("../gen/c/alert_catalog_data.generated.c", import.meta.url),
  "utf8",
);
assert.match(generatedHeader, /ALERT_MOTOR_COMM_LOSS = 0/);
assert.match(generatedHeader, /ALERT_BMS_CELL_TEMP_HIGH = 41/);
assert.match(
  generatedHeader,
  new RegExp(`#define ALERT_DESCRIPTION_MAX_LENGTH ${expectedDescriptionBufferSize}`),
);
assert.match(
  generatedHeader,
  /#define ALERT_UNKNOWN_DESCRIPTION_FORMAT "Unrecognized firmware alert ID %lu\."/,
);
assert.match(publicHeader, /ResolvedAlert_S resolve_alert/);
assert.match(publicHeader, /ErrorFlagsReport_S resolve_error_flags/);
const cResolver = readFileSync(
  new URL("../gen/c/alert_catalog.c", import.meta.url),
  "utf8",
);
assert.match(
  cResolver,
  /\.latched = \(value & FAULT_DAMP_LATCHED_FLAG\) != 0U/,
);
assert.match(generatedData, /const AlertCatalogEntry_S ALERT_CATALOG_DATA/);
assert.match(generatedData, /\.alert_id = ALERT_BMS_LOW_SOC/);
assert.match(generatedData, /\.severity = ALERT_SEVERITY_WARNING/);
assert.match(generatedData, /\.description = "Battery state of charge is low\."/);
assert.match(generatedData, /const ErrorFlagCatalogEntry_S ERROR_FLAG_CATALOG_DATA/);

assert.throws(() => resolveErrorFlags(2 ** 32), RangeError);
console.log("TypeScript fault resolver OK");
