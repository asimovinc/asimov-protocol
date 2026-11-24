import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  AlertId,
  AlertSeverity,
  getAlertDefinition,
} from "../gen/ts/dist/alerts.js";
import { getErrorReport } from "../gen/ts/dist/error_flags.js";
import { validateAlertCatalog } from "../pkg/alerts/schema.mjs";


const clear = getErrorReport(0);
assert.equal(clear.latched, false);
assert.deepEqual(clear.faults, []);

const latchOnly = getErrorReport(1);
const faultOnly = getErrorReport(2);
const latchAndFault = getErrorReport(3);
assert.equal(latchOnly.latched, true);
assert.equal(faultOnly.latched, false);
assert.equal(latchAndFault.latched, true);
assert.deepEqual(latchOnly.faults, []);
assert.deepEqual(faultOnly.faults, latchAndFault.faults);

const fall = getErrorReport(1 + 2 ** (1 + 7));
assert.equal(fall.faults[0].alertId, AlertId.FALL_DETECTED);
assert.equal(fall.faults[0].description, "A fall was detected.");

const combined = getErrorReport(1 + 2 ** (1 + 0) + 2 ** (1 + 4));
assert.deepEqual(
  combined.faults.map((fault) => fault.alertId),
  [AlertId.MOTOR_COMM_LOSS, AlertId.WATCHDOG_TIMEOUT],
);

assert.equal(
  getAlertDefinition(AlertId.BMS_LOW_SOC),
  "Battery state of charge is low.",
);
assert.equal(
  getAlertDefinition(AlertId.RESERVED_CRITICAL_15),
  "Reserved critical alert slot 15.",
);
assert.equal(
  getAlertDefinition(48),
  "Unrecognized firmware alert ID.",
);

const futureFault = getErrorReport(1 + 2 ** (1 + 15) + 2 ** 17);
assert.equal(futureFault.faults[0].alertId, AlertId.RESERVED_CRITICAL_15);
assert.equal(futureFault.faults[0].description, "Reserved critical alert slot 15.");
assert.equal(futureFault.faults[1].alertId, null);
assert.equal(
  futureFault.faults[1].description,
  "Unrecognized firmware safety fault (bit 17).",
);

const allBits = getErrorReport(2 ** 32 - 1);
assert.equal(allBits.latched, true);
assert.equal(allBits.faults.length, 31);
assert.equal(allBits.faults.at(-1).bit, 31);

const catalog = JSON.parse(readFileSync(
  new URL("../pkg/alerts/catalog.json", import.meta.url),
  "utf8",
));
const layout = validateAlertCatalog(catalog);
assert.equal(layout.alerts.length, 48);
assert.deepEqual(layout.alerts.map((alert) => alert.alert_id),
  Array.from({ length: 48 }, (_unused, index) => index));
assert.equal(AlertId.BMS_LOW_SOC, 27);
assert.equal(AlertId.RESERVED_CRITICAL_15, 15);
assert.deepEqual(Object.values(AlertId),
  Array.from({ length: 48 }, (_unused, index) => index));
assert.equal(new Set(Object.values(AlertId)).size, 48);
assert.equal(Object.hasOwn(AlertId, "COUNT"), false);
assert.deepEqual(AlertSeverity, { Critical: 0, Warning: 1, Info: 2 });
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

const invalidEnumName = structuredClone(catalog);
invalidEnumName.alerts.critical.alerts[0].enum_name = "ALERT_MOTOR-COMM-LOSS";
assert.throws(
  () => validateAlertCatalog(invalidEnumName),
  /invalid alert enum name: ALERT_MOTOR-COMM-LOSS/,
);

for (const generatedName of [
  "ALERT_CATALOG_DATA",
  "ALERT_COUNT",
  "ALERT_SEVERITY_CRITICAL",
]) {
  const generatedNameCollision = structuredClone(catalog);
  generatedNameCollision.alerts.critical.alerts[0].enum_name = generatedName;
  assert.throws(
    () => validateAlertCatalog(generatedNameCollision),
    new RegExp(`alert enum name collides with generated C API: ${generatedName}`),
  );
}

const missingDescription = structuredClone(catalog);
missingDescription.alerts.critical.alerts[0].description = "";
assert.throws(
  () => validateAlertCatalog(missingDescription),
  /missing description for ALERT_MOTOR_COMM_LOSS/,
);

const controlCharacter = structuredClone(catalog);
controlCharacter.alerts.critical.alerts[0].description = "Motor\ncommunication loss.";
assert.throws(
  () => validateAlertCatalog(controlCharacter),
  /control character in description for ALERT_MOTOR_COMM_LOSS/,
);

const cCommentTerminator = structuredClone(catalog);
cCommentTerminator.alerts.critical.alerts[0].description =
  "Motor voltage */ current mismatch.";
assert.throws(
  () => validateAlertCatalog(cCommentTerminator),
  /C comment delimiter \*\/ in description for ALERT_MOTOR_COMM_LOSS/,
);

const cCommentOpener = structuredClone(catalog);
cCommentOpener.alerts.critical.alerts[0].description =
  "Motor voltage /\* current mismatch.";
assert.throws(
  () => validateAlertCatalog(cCommentOpener),
  /C comment delimiter \/\* in description for ALERT_MOTOR_COMM_LOSS/,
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
assert.match(generatedHeader, /#define ALERT_COUNT 48/);
assert.doesNotMatch(generatedHeader, /ALERT_COUNT = 48/);
assert.match(
  generatedHeader,
  /UINT32_C gives mask literals an unsigned 32-bit type before shifting/,
);
assert.match(publicHeader, /const char\* get_alert_definition/);
assert.match(publicHeader, /void get_error_report\(uint32_t value, ErrorReport_S\* report\)/);
assert.match(publicHeader, /#ifdef __cplusplus\nextern "C" \{/);
assert.doesNotMatch(publicHeader, /asimov_diagnostics\.pb\.h/);
const cResolver = readFileSync(
  new URL("../gen/c/alert_catalog.c", import.meta.url),
  "utf8",
);
assert.match(
  cResolver,
  /report->latched = \(value & FAULT_DAMP_LATCHED_FLAG\) != 0U/,
);
assert.match(generatedData, /const AlertCatalogEntry_S ALERT_CATALOG_DATA/);
assert.match(generatedData, /\.alert_id = ALERT_BMS_LOW_SOC/);
assert.match(generatedData, /\.severity = ALERT_SEVERITY_WARNING/);
assert.match(generatedData, /\.description = "Battery state of charge is low\."/);
assert.match(generatedData, /const ErrorFlagCatalogEntry_S ERROR_FLAG_CATALOG_DATA/);

assert.throws(() => getErrorReport(2 ** 32), RangeError);
assert.throws(() => getAlertDefinition(2 ** 32), RangeError);
console.log("TypeScript fault resolver OK");
