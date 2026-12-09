import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  ALERT_COUNT,
  AlertId,
  AlertSeverity,
  getAlertDefinition,
  partBits,
  partLabels,
  whyText,
} from "../gen/ts/dist/alerts.js";
import { requireNothingForgotten, validateAlertCatalog } from "../pkg/alerts/schema.mjs";

/** A code has four digits: the subsystem, the group, and two for the alert in the group. */
const FIRST_CODE = 1000;
const LAST_CODE = 9999;

/** A code of a listed group (motors, thermal) that the catalog gives to no alert. */
const UNUSED_CODE = 1199;
/** Numbers that are not the code of an alert. */
const NUMBER_WITH_THREE_DIGITS = 999;
const NUMBER_WITH_FIVE_DIGITS = 10000;
const CODE_IN_A_SPARE_SUBSYSTEM = 9000;
const CODE_IN_AN_UNLISTED_GROUP_OF_MOTORS = 1900;
const MOTOR_NAMES = ["L_Hip_Pitch", "L_Hip_Roll", "L_Hip_Yaw", "L_Knee"];


// ---- the lookup functions

const overtemp = getAlertDefinition(AlertId.MOTOR_OVERTEMP);
assert.equal(overtemp.title, "A motor overheated.");
assert.equal(overtemp.severity, "critical");
assert.equal(overtemp.parts, "motor");
assert.equal(overtemp.reading.unit, "°C");
assert.match(overtemp.check, /cool down/);
assert.equal(whyText(overtemp, 1), "Its temperature is over the limit.");
assert.equal(whyText(overtemp, 0), undefined);
assert.equal(whyText(overtemp, 99), undefined);

assert.equal(getAlertDefinition(AlertId.MOTOR_OVERCURRENT).reading, null);
assert.equal(getAlertDefinition(UNUSED_CODE), undefined);
assert.equal(getAlertDefinition(0), undefined);
assert.equal(getAlertDefinition(NUMBER_WITH_THREE_DIGITS), undefined);
assert.equal(getAlertDefinition(NUMBER_WITH_FIVE_DIGITS), undefined);
assert.equal(getAlertDefinition(2 ** 32 - 1), undefined);

assert.deepEqual(partBits(0), []);
assert.deepEqual(partBits(0b1001), [0, 3]);
assert.deepEqual(partBits(2 ** 31), [31]);

assert.deepEqual(partLabels(overtemp, 0b1001, MOTOR_NAMES), ["L_Hip_Pitch", "L_Knee"]);
assert.deepEqual(partLabels(overtemp, 0b1001), ["motor 0", "motor 3"]);
assert.deepEqual(partLabels(overtemp, 2 ** 7, MOTOR_NAMES), ["motor 7"]);

const watchdog = getAlertDefinition(AlertId.WATCHDOG_TIMEOUT);
assert.deepEqual(partLabels(watchdog, 0b10, MOTOR_NAMES), ["policy"]);
const protection = getAlertDefinition(AlertId.BMS_PROTECTION);
assert.deepEqual(
  partLabels(protection, 2 ** 1 + 2 ** 10),
  ["cell undervoltage", "short circuit"],
);
assert.deepEqual(partLabels(protection, 2 ** 15), ["battery protection 15"]);
assert.deepEqual(partLabels(getAlertDefinition(AlertId.FALL_DETECTED), 0), []);

assert.throws(() => getAlertDefinition(2 ** 32), RangeError);
assert.throws(() => getAlertDefinition(1.5), TypeError);
assert.throws(() => partBits(-1), RangeError);


// ---- the codes

const codes = Object.values(AlertId);
assert.equal(codes.length, ALERT_COUNT);
assert.equal(new Set(codes).size, ALERT_COUNT);
assert.ok(codes.every((code) => code >= FIRST_CODE && code <= LAST_CODE));
assert.equal(Object.hasOwn(AlertId, "COUNT"), false);
assert.equal(AlertId.MOTORS_NO_FEEDBACK, 1000);
assert.equal(AlertId.MOTORS_LOST, 1001);
assert.equal(AlertId.BMS_LOW_SOC, 4101);
assert.equal(AlertId.WATCHDOG_TIMEOUT, 7000);
assert.deepEqual(AlertSeverity, { Critical: 0, Warning: 1, Info: 2 });


// ---- the catalog and what the schema refuses

const catalog = JSON.parse(readFileSync(
  new URL("../pkg/alerts/catalog.json", import.meta.url),
  "utf8",
));
const layout = validateAlertCatalog(catalog);
assert.equal(layout.alertCount, ALERT_COUNT);
assert.deepEqual(
  layout.subsystems.map(({ digit, name }) => `${digit} ${name}`),
  ["1 Motors", "2 Communication", "3 Sensors", "4 Power", "5 Safety", "6 Control", "7 System"],
);
assert.deepEqual(layout.alerts.map((alert) => alert.code), codes);

/** The catalog with one change, to show that the schema refuses it. */
function changedCatalog(change) {
  const changed = structuredClone(catalog);
  change(changed);
  return changed;
}

function assertRefused(change, message) {
  assert.throws(() => validateAlertCatalog(changedCatalog(change)), message);
}

const indexOfAlert = (name) => catalog.alerts.findIndex((alert) => alert.name === name);
const OVERTEMP = indexOfAlert("MOTOR_OVERTEMP");

assertRefused((changed) => { changed.catalog_version = 2; }, /catalog_version must be 3/);

// A code has four digits and belongs to a subsystem and a group that the catalog lists.
for (const notFourDigits of [0, NUMBER_WITH_THREE_DIGITS, NUMBER_WITH_FIVE_DIGITS, 1000.5]) {
  assertRefused(
    (changed) => { changed.alerts[0].code = notFourDigits; },
    /the code of MOTORS_NO_FEEDBACK must be from 1000 to 9999/,
  );
}
assertRefused(
  (changed) => { changed.alerts[0].code = CODE_IN_A_SPARE_SUBSYSTEM; },
  /the code of MOTORS_NO_FEEDBACK \(9000\) is in subsystem 9, which subsystems does not list/,
);
assertRefused(
  (changed) => { changed.alerts[0].code = CODE_IN_AN_UNLISTED_GROUP_OF_MOTORS; },
  /the code of MOTORS_NO_FEEDBACK \(1900\) is in group 9 of subsystem Motors, which its groups do not list/,
);
assertRefused(
  (changed) => { changed.alerts[1].code = changed.alerts[0].code; },
  /alert MOTORS_LOST \(code 1000\) is out of order/,
);

// The subsystems and their groups.
assertRefused((changed) => { delete changed.subsystems; }, /subsystems must list the subsystems/);
assertRefused(
  (changed) => { changed.subsystems[0].digit = 0; },
  /a subsystem must have a digit from 1 to 9/,
);
assertRefused(
  (changed) => { changed.subsystems[1].digit = changed.subsystems[0].digit; },
  /subsystem 1 \(Communication\) is out of order/,
);
assertRefused(
  (changed) => { changed.subsystems[1].name = changed.subsystems[0].name; },
  /subsystem name Motors is listed twice/,
);
assertRefused(
  (changed) => { changed.subsystems[0].groups = []; },
  /subsystem Motors must list its groups/,
);
assertRefused(
  (changed) => { changed.subsystems[0].groups[0].digit = 10; },
  /a group of subsystem Motors must have a digit from 0 to 9/,
);
assertRefused(
  (changed) => { changed.subsystems[0].groups[1].digit = changed.subsystems[0].groups[0].digit; },
  /group of subsystem Motors 0 \(Thermal\) is out of order/,
);
assertRefused(
  (changed) => { changed.subsystems[0].groups[0].name = ""; },
  /the name of group 0 of subsystem Motors must be a text/,
);
assertRefused(
  (changed) => { changed.subsystems[0].colour = "red"; },
  /a subsystem has unknown keys: colour/,
);
assertRefused(
  (changed) => { changed.alerts[1].name = changed.alerts[0].name; },
  /alert name MOTORS_NO_FEEDBACK is listed twice/,
);

// A removed alert's code and a removed reason's value stay taken.
const TEMP_HIGH = indexOfAlert("MOTOR_TEMP_HIGH");
const MOTORS_LOST = indexOfAlert("MOTORS_LOST");
const VALUE_OF_REMOVED_WHOLE_BUS = 2;
/** The catalog has removed no alert yet: these tests remove one that never was. */
const REMOVED_ALERT = { code: UNUSED_CODE, name: "MOTOR_ONCE_REMOVED" };
const listAsRemoved = (changed) => { changed.retired.push({ ...REMOVED_ALERT }); };
assert.deepEqual(catalog.retired, []);
assertRefused(
  (changed) => {
    listAsRemoved(changed);
    changed.alerts[TEMP_HIGH].code = REMOVED_ALERT.code;
  },
  /alert MOTOR_TEMP_HIGH takes code 1199, which the removed alert MOTOR_ONCE_REMOVED had/,
);
assertRefused(
  (changed) => { changed.alerts[MOTORS_LOST].why[0].value = VALUE_OF_REMOVED_WHOLE_BUS; },
  /reason TOO_MANY of MOTORS_LOST takes value 2, which the removed reason WHOLE_BUS had/,
);
assertRefused(
  (changed) => { delete changed.retired; },
  /retired must list the removed alerts/,
);
assertRefused(
  (changed) => {
    listAsRemoved(changed);
    listAsRemoved(changed);
  },
  /removed alert code 1199 is listed twice/,
);
// The numbers alerts had before the 4-digit codes are not codes: they are not listed.
assertRefused(
  (changed) => { changed.retired.push({ code: 18, name: "IMU_DEGRADED" }); },
  /the code of the removed alert IMU_DEGRADED must be from 1000 to 9999/,
);
assertRefused(
  (changed) => { changed.alerts[MOTORS_LOST].retired_why = []; },
  /retired_why of MOTORS_LOST must list its removed reasons, or be left out/,
);
assertRefused(
  (changed) => {
    listAsRemoved(changed);
    changed.alerts[TEMP_HIGH].name = REMOVED_ALERT.name;
  },
  /alert MOTOR_ONCE_REMOVED \(code 1101\) takes the name of the removed alert with code 1199/,
);

// Next to the catalog it replaces, a catalog must account for every code and reason
// value the earlier one had given out: the schema alone cannot see a silent deletion.
function assertForgotten(change, message) {
  assert.throws(() => requireNothingForgotten(catalog, changedCatalog(change)), message);
}
function assertNothingForgotten(change) {
  requireNothingForgotten(catalog, changedCatalog(change));
}
const CODE_OF_TEMP_HIGH = catalog.alerts[TEMP_HIGH].code;
const FIRST_REASON_OF_MOTORS_LOST = catalog.alerts[MOTORS_LOST].why[0];

assertNothingForgotten(() => {});
assertNothingForgotten((later) => { later.alerts[TEMP_HIGH].name = "MOTOR_RATHER_WARM"; });
assertNothingForgotten((later) => {
  later.alerts.splice(TEMP_HIGH, 1);
  later.retired.push({ code: CODE_OF_TEMP_HIGH, name: "MOTOR_TEMP_HIGH" });
});
assertNothingForgotten((later) => {
  later.alerts[MOTORS_LOST].why.shift();
  later.alerts[MOTORS_LOST].retired_why.push({
    value: FIRST_REASON_OF_MOTORS_LOST.value, name: FIRST_REASON_OF_MOTORS_LOST.name,
  });
});
assertForgotten(
  (later) => { later.alerts.splice(TEMP_HIGH, 1); },
  /code 1101 \(MOTOR_TEMP_HIGH\) is gone: an alert that is removed is listed in retired/,
);
assertForgotten(
  (later) => { later.alerts[TEMP_HIGH].code = UNUSED_CODE; },
  /code 1101 \(MOTOR_TEMP_HIGH\) is gone/,
);
assert.throws(
  () => requireNothingForgotten(changedCatalog(listAsRemoved), catalog),
  /retired no longer lists code 1199 \(MOTOR_ONCE_REMOVED\): a removed alert stays listed/,
);
assertForgotten(
  (later) => { later.alerts[MOTORS_LOST].why.shift(); },
  /reason value 1 \(TOO_MANY\) of MOTORS_LOST is gone: a reason that is removed is listed in retired_why/,
);
assertForgotten(
  (later) => { delete later.alerts[MOTORS_LOST].retired_why; },
  /retired_why of MOTORS_LOST no longer lists value 2 \(WHOLE_BUS\): a removed reason stays listed/,
);
// An earlier catalog from before the lists of removed alerts and reasons has neither.
const beforeTheRemovedLists = changedCatalog((earlier) => {
  delete earlier.retired;
  delete earlier.alerts[MOTORS_LOST].retired_why;
});
requireNothingForgotten(beforeTheRemovedLists, catalog);
assertRefused(
  (changed) => { changed.alerts[0].name = "MOTOR-COMM-LOSS"; },
  /invalid alert name: MOTOR-COMM-LOSS/,
);
for (const generatedName of ["CATALOG_DATA", "CODE_MOTOR_SILENT", "COUNT", "SEVERITY_CRITICAL"]) {
  assertRefused(
    (changed) => { changed.alerts[0].name = generatedName; },
    new RegExp(`alert name collides with the generated C header: ${generatedName}`),
  );
}
assertRefused(
  (changed) => { changed.alerts[0].severity = "fatal"; },
  /the severity of MOTORS_NO_FEEDBACK must be one of critical, warning, info/,
);
assertRefused(
  (changed) => { changed.alerts[0].parts = "wheel"; },
  /the parts of MOTORS_NO_FEEDBACK must be one of robot, motor/,
);
assertRefused(
  (changed) => { changed.alerts[0].title = ""; },
  /the title of MOTORS_NO_FEEDBACK must be a text/,
);
assertRefused(
  (changed) => { changed.alerts[0].title = "No motor\nanswers."; },
  /the title of MOTORS_NO_FEEDBACK has a control character/,
);
assertRefused(
  (changed) => { changed.alerts[0].check = "Check the cables */ and restart."; },
  /the check of MOTORS_NO_FEEDBACK has a C comment delimiter/,
);
assertRefused(
  (changed) => { changed.alerts[0].description = "An old key."; },
  /alert MOTORS_NO_FEEDBACK has unknown keys: description/,
);
assertRefused(
  (changed) => { changed.alerts[OVERTEMP].why[0].value = 0; },
  /a reason of MOTOR_OVERTEMP must have a value from 1 to 255/,
);
assertRefused(
  (changed) => { changed.alerts[OVERTEMP].why[1].value = changed.alerts[OVERTEMP].why[0].value; },
  /reason value of MOTOR_OVERTEMP 1 is listed twice/,
);
assertRefused(
  (changed) => { changed.alerts[OVERTEMP].why = []; },
  /why of MOTOR_OVERTEMP must list its reasons, or be left out/,
);
assertRefused(
  (changed) => { delete changed.alerts[OVERTEMP].reading.unit; },
  /the unit of the reading of MOTOR_OVERTEMP must be a text/,
);
assertRefused(
  (changed) => { changed.part_kinds = changed.part_kinds.filter(({ name }) => name !== "robot"); },
  /part_kinds must include "robot"/,
);
assertRefused(
  (changed) => {
    const threads = changed.part_kinds.find(({ name }) => name === "thread");
    threads.names = Array.from({ length: 33 }, (_unused, bit) => `thread ${bit}`);
  },
  /part kind thread can name at most 32 parts/,
);


// ---- the generated C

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
// An alert's constant is its row, in order of code; its code has a constant of its own.
assert.match(generatedHeader, /ALERT_MOTORS_NO_FEEDBACK = 0,  \/\*\*< 1000: /);
assert.match(generatedHeader, /ALERT_MOTORS_LOST = 1,/);
assert.match(generatedHeader, new RegExp(`ALERT_WATCHDOG_TIMEOUT = ${ALERT_COUNT - 1} `));
assert.match(generatedHeader, /ALERT_CODE_MOTORS_NO_FEEDBACK = 1000,/);
assert.match(generatedHeader, /ALERT_CODE_MOTOR_SILENT = 1003,/);
assert.match(generatedHeader, /ALERT_CODE_WATCHDOG_TIMEOUT = 7000\n/);
assert.match(generatedHeader, new RegExp(`#define ALERT_COUNT ${ALERT_COUNT} `));
assert.doesNotMatch(generatedHeader, /ALERT_CODE_LIMIT/);
assert.match(generatedHeader, /ALERT_WHY_MOTOR_OVERTEMP_MEASURED = 1,/);
assert.match(generatedHeader, /ALERT_PARTS_BATTERY_PROTECTION = /);
assert.match(generatedHeader, /ALERT_THREAD_WATCHDOG = 4,/);
assert.match(generatedHeader, /ALERT_BATTERY_PROTECTION_FRONT_END_CHIP_ERROR = 11,/);
assert.match(publicHeader, /const AlertCatalogEntry_S\* get_alert_definition\(uint32_t code\)/);
assert.match(publicHeader, /const AlertCatalogEntry_S\* get_alert_definition_by_id\(AlertId_E alert\)/);
assert.match(publicHeader, /#ifdef __cplusplus\nextern "C" \{/);
assert.doesNotMatch(publicHeader, /asimov_diagnostics\.pb\.h/);
assert.match(generatedData, /const AlertCatalogEntry_S ALERT_CATALOG_DATA\[ALERT_COUNT\]/);
assert.match(generatedData, /\[ALERT_BMS_LOW_SOC\] = \{\n        \.code = ALERT_CODE_BMS_LOW_SOC,/);
assert.match(generatedData, /\.severity = ALERT_SEVERITY_WARNING,/);
assert.match(generatedData, /\.title = "The battery is low\.",/);
assert.match(generatedData, /\.reasons = REASONS_OF_MOTOR_OVERTEMP,/);

console.log("TypeScript alert catalog OK");
