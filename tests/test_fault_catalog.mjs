import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  ALERT_CATALOG,
  AlertSeverity,
  getAlertDefinition,
} from "../gen/ts/dist/alerts.js";
import { decodeErrorFlags } from "../gen/ts/dist/faults.js";
import { validateAlertCatalog } from "../pkg/alerts/schema.mjs";


const clear = decodeErrorFlags(0);
assert.equal(clear.latched, false);
assert.deepEqual(clear.faults, []);

const fall = decodeErrorFlags(1 | 2 ** (1 + 7));
assert.equal(fall.faults[0].identity, "fall_detected");
assert.equal(fall.faults[0].operatorCopy, "A fall was detected.");

const combined = decodeErrorFlags(1 | 2 ** (1 + 0) | 2 ** (1 + 4));
assert.deepEqual(
  combined.faults.map((fault) => fault.identity),
  ["motor_comm_loss", "watchdog_timeout"],
);

const catalog = JSON.parse(readFileSync(
  new URL("../pkg/alerts/catalog.json", import.meta.url),
  "utf8",
));
const layout = validateAlertCatalog(catalog);
assert.equal(ALERT_CATALOG.length, 48);
assert.deepEqual(ALERT_CATALOG.map((alert) => alert.alertId),
  Array.from({ length: 48 }, (_unused, index) => index));
assert.equal(getAlertDefinition(0).severityValue, AlertSeverity.Critical);
assert.equal(getAlertDefinition(16).severityValue, AlertSeverity.Warning);
assert.equal(getAlertDefinition(32).severityValue, AlertSeverity.Info);
assert.equal(getAlertDefinition(6).reserved, true);
assert.equal(getAlertDefinition(48), undefined);
assert.equal(layout.criticalAlertSlots, 16);
assert.equal(layout.alertShift + 15, 16);

const invalid = structuredClone(catalog);
invalid.alerts.splice(15, 1);
assert.throws(() => validateAlertCatalog(invalid), /explicitly define all 48 slots/);

const reservedIdentity = structuredClone(catalog);
reservedIdentity.alerts[0].identity = "unknown_alert_7";
assert.throws(
  () => validateAlertCatalog(reservedIdentity),
  /reserved alert identity: unknown_alert_7/,
);

const wrongSeverity = structuredClone(catalog);
wrongSeverity.alerts[16].severity = "critical";
assert.throws(
  () => validateAlertCatalog(wrongSeverity),
  /alert 16 must have severity warning/,
);

const generatedHeader = readFileSync(
  new URL("../gen/c/include/asimov_protocol/alert_catalog.generated.h", import.meta.url),
  "utf8",
);
assert.match(generatedHeader, /ALERT_MOTOR_COMM_LOSS = 0/);
assert.match(generatedHeader, /ALERT_BMS_CELL_TEMP_HIGH = 41/);
assert.match(generatedHeader, /ALERT_COUNT = 48/);

const reservedFlags = Array.from(
  { length: 15 },
  (_unused, index) => 2 ** (17 + index),
).reduce((total, flag) => total + flag, 0);
const future = decodeErrorFlags(1 + 2 ** 16 + reservedFlags);
assert.deepEqual(
  future.faults.map((fault) => fault.identity),
  Array.from({ length: 16 }, (_unused, index) => `unknown_bit_${16 + index}`),
);
assert.equal(future.unknownFlags, 2 ** 16 + reservedFlags);

assert.throws(() => decodeErrorFlags(2 ** 32), RangeError);
console.log("TypeScript fault catalog OK");
