/** Validation for the Asimov alert catalog (catalog.json). */

/**
 * The format of catalog.json. Format 3 is the one with 4-digit codes that say the
 * subsystem and the group; in formats 1 and 2 the codes were counted from 0. The
 * history check compares two catalogs only when they have the same format.
 */
export const CATALOG_VERSION = 3;

/**
 * An alert code has four digits, S G NN: the subsystem, the group in that subsystem,
 * and the alert's number in the group. catalog.json lists the subsystems and groups.
 * A code never starts with 0, so it always has four digits.
 */
const FIRST_SUBSYSTEM_DIGIT = 1;
const LAST_SUBSYSTEM_DIGIT = 9;
const FIRST_GROUP_DIGIT = 0;
const LAST_GROUP_DIGIT = 9;
const CODES_PER_GROUP = 100;
const GROUPS_PER_SUBSYSTEM = LAST_GROUP_DIGIT - FIRST_GROUP_DIGIT + 1;
const CODES_PER_SUBSYSTEM = CODES_PER_GROUP * GROUPS_PER_SUBSYSTEM;
const FIRST_CODE = FIRST_SUBSYSTEM_DIGIT * CODES_PER_SUBSYSTEM;
const LAST_CODE = (LAST_SUBSYSTEM_DIGIT + 1) * CODES_PER_SUBSYSTEM - 1;

const subsystemDigitOf = (code) => Math.floor(code / CODES_PER_SUBSYSTEM);
const groupDigitOf = (code) => Math.floor(code / CODES_PER_GROUP) % GROUPS_PER_SUBSYSTEM;

/** `AlertCondition.parts` is a uint32: one bit per part. */
const PARTS_FIELD_BITS = 32;

/** `why` 0 means "this alert has only one reason", so a listed reason starts at 1. */
const FIRST_WHY_VALUE = 1;
const LAST_WHY_VALUE = 255;

/** Most serious first. The value orders alerts for display; it is not on the wire. */
const SEVERITIES = [
  { name: "critical", value: 0 },
  { name: "warning", value: 1 },
  { name: "info", value: 2 },
];

/** The part kind of an alert about the whole robot: it names no parts. */
const WHOLE_ROBOT_PART_KIND = "robot";

const ALERT_KEYS = [
  "code", "name", "severity", "parts", "title", "why", "retired_why", "reading", "check",
];
const SUBSYSTEM_KEYS = ["digit", "name", "groups"];
const GROUP_KEYS = ["digit", "name"];
const PART_KIND_KEYS = ["name", "meaning", "names"];
const WHY_KEYS = ["value", "name", "text"];
const RETIRED_ALERT_KEYS = ["code", "name"];
const RETIRED_WHY_KEYS = ["value", "name"];
const READING_KEYS = ["unit", "of"];

const CONSTANT_NAME = /^[A-Z][A-Z0-9_]*$/;
const PART_KIND_NAME = /^[a-z][a-z0-9_]*$/;

/** Names the generated C header defines itself: an alert may not take one. */
const RESERVED_GENERATED_C_NAMES = new Set([
  "ALERT_CATALOG_DATA",
  "ALERT_COUNT",
  "ALERT_SEVERITY_CRITICAL",
  "ALERT_SEVERITY_WARNING",
  "ALERT_SEVERITY_INFO",
  "ALERT_WHY_ONLY_REASON",
]);

/** The generated C header names the code of alert X `ALERT_CODE_X`: no alert is named `CODE_...`. */
const GENERATED_C_CODE_NAME_PREFIX = "CODE_";

const collidesWithGeneratedCName = (alertName) =>
  RESERVED_GENERATED_C_NAMES.has(`ALERT_${alertName}`) ||
  alertName.startsWith(GENERATED_C_CODE_NAME_PREFIX);


function fail(message) {
  throw new Error(`alert catalog: ${message}`);
}

function requireKnownKeys(object, knownKeys, where) {
  if (object === null || typeof object !== "object" || Array.isArray(object)) {
    fail(`${where} must be an object`);
  }
  const unknown = Object.keys(object).filter((key) => !knownKeys.includes(key));
  if (unknown.length > 0) {
    fail(`${where} has unknown keys: ${unknown.join(", ")}`);
  }
}

/** A text that people read and that the generator writes into C, Python and TypeScript. */
function requireText(text, where) {
  if (typeof text !== "string" || text.length === 0) {
    fail(`${where} must be a text`);
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    fail(`${where} has a control character`);
  }
  if (text.includes("/*") || text.includes("*/")) {
    fail(`${where} has a C comment delimiter`);
  }
}

function requireUnique(values, what) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) {
      fail(`${what} ${value} is listed twice`);
    }
    seen.add(value);
  }
}

function isDigitFrom(digit, first, last) {
  return Number.isInteger(digit) && digit >= first && digit <= last;
}

function requireAscendingDigits(entries, what) {
  entries.forEach((entry, index) => {
    if (index > 0 && entry.digit <= entries[index - 1].digit) {
      fail(`${what} ${entry.digit} (${entry.name}) is out of order: ` +
           "list them by digit, each digit once");
    }
  });
}

function validateGroup(group, subsystemName) {
  requireKnownKeys(group, GROUP_KEYS, `a group of subsystem ${subsystemName}`);
  if (!isDigitFrom(group.digit, FIRST_GROUP_DIGIT, LAST_GROUP_DIGIT)) {
    fail(`a group of subsystem ${subsystemName} must have a digit from ` +
         `${FIRST_GROUP_DIGIT} to ${LAST_GROUP_DIGIT}`);
  }
  requireText(group.name, `the name of group ${group.digit} of subsystem ${subsystemName}`);
  return { digit: group.digit, name: group.name };
}

function validateSubsystem(subsystem) {
  requireKnownKeys(subsystem, SUBSYSTEM_KEYS, "a subsystem");
  if (!isDigitFrom(subsystem.digit, FIRST_SUBSYSTEM_DIGIT, LAST_SUBSYSTEM_DIGIT)) {
    fail(`a subsystem must have a digit from ${FIRST_SUBSYSTEM_DIGIT} to ${LAST_SUBSYSTEM_DIGIT}`);
  }
  requireText(subsystem.name, `the name of subsystem ${subsystem.digit}`);
  if (!Array.isArray(subsystem.groups) || subsystem.groups.length === 0) {
    fail(`subsystem ${subsystem.name} must list its groups`);
  }
  const groups = subsystem.groups.map((group) => validateGroup(group, subsystem.name));
  requireAscendingDigits(groups, `group of subsystem ${subsystem.name}`);
  requireUnique(groups.map(({ name }) => name), `group name of subsystem ${subsystem.name}`);

  return { digit: subsystem.digit, name: subsystem.name, groups };
}

/** The subsystems an alert code can belong to, each with its groups. */
function validateSubsystems(subsystems) {
  if (!Array.isArray(subsystems) || subsystems.length === 0) {
    fail("subsystems must list the subsystems and their groups");
  }
  const validated = subsystems.map(validateSubsystem);
  requireAscendingDigits(validated, "subsystem");
  requireUnique(validated.map(({ name }) => name), "subsystem name");
  return validated;
}

/** A code has four digits and names a subsystem and a group that the catalog lists. */
function requireCodeOfAListedGroup(code, owner, subsystems) {
  if (!Number.isInteger(code) || code < FIRST_CODE || code > LAST_CODE) {
    fail(`the code of ${owner} must be from ${FIRST_CODE} to ${LAST_CODE}`);
  }
  const subsystem = subsystems.find(({ digit }) => digit === subsystemDigitOf(code));
  if (subsystem === undefined) {
    fail(`the code of ${owner} (${code}) is in subsystem ${subsystemDigitOf(code)}, ` +
         "which subsystems does not list");
  }
  const groupIsListed = subsystem.groups.some(({ digit }) => digit === groupDigitOf(code));
  if (!groupIsListed) {
    fail(`the code of ${owner} (${code}) is in group ${groupDigitOf(code)} of subsystem ` +
         `${subsystem.name}, which its groups do not list`);
  }
}

function validatePartKind(partKind) {
  requireKnownKeys(partKind, PART_KIND_KEYS, "a part kind");
  if (!PART_KIND_NAME.test(partKind.name ?? "")) {
    fail(`invalid part kind name: ${partKind.name}`);
  }
  requireText(partKind.meaning, `the meaning of part kind ${partKind.name}`);

  const names = partKind.names ?? [];
  if (!Array.isArray(names) || names.length > PARTS_FIELD_BITS) {
    fail(`part kind ${partKind.name} can name at most ${PARTS_FIELD_BITS} parts`);
  }
  names.forEach((name, bit) => requireText(name, `part ${bit} of part kind ${partKind.name}`));
  requireUnique(names, `part of part kind ${partKind.name}`);

  return { name: partKind.name, meaning: partKind.meaning, names };
}

function validatePartKinds(partKinds) {
  if (!Array.isArray(partKinds) || partKinds.length === 0) {
    fail("part_kinds must list the kinds of part an alert can name");
  }
  const validated = partKinds.map(validatePartKind);
  requireUnique(validated.map(({ name }) => name), "part kind");
  if (!validated.some(({ name }) => name === WHOLE_ROBOT_PART_KIND)) {
    fail(`part_kinds must include "${WHOLE_ROBOT_PART_KIND}"`);
  }
  return validated;
}

function validateWhy(why, alertName) {
  if (why === undefined) {
    return [];
  }
  if (!Array.isArray(why) || why.length === 0) {
    fail(`why of ${alertName} must list its reasons, or be left out`);
  }
  why.forEach((reason) => {
    requireKnownKeys(reason, WHY_KEYS, `a reason of ${alertName}`);
    if (!isWhyValue(reason.value)) {
      fail(`a reason of ${alertName} must have a value from ` +
           `${FIRST_WHY_VALUE} to ${LAST_WHY_VALUE}`);
    }
    if (!CONSTANT_NAME.test(reason.name ?? "")) {
      fail(`invalid reason name in ${alertName}: ${reason.name}`);
    }
    requireText(reason.text, `the text of reason ${reason.name} of ${alertName}`);
  });
  requireUnique(why.map(({ value }) => value), `reason value of ${alertName}`);
  requireUnique(why.map(({ name }) => name), `reason name of ${alertName}`);

  return why.map(({ value, name, text }) => ({ value, name, text }));
}

function isWhyValue(value) {
  return Number.isInteger(value) && value >= FIRST_WHY_VALUE && value <= LAST_WHY_VALUE;
}

/**
 * The reasons an alert once had and no longer gives. Their values stay taken: a reader
 * with an older catalog would show the old text for a new reason.
 */
function requireNoRetiredWhyValueInUse(retiredWhy, why, alertName) {
  if (retiredWhy === undefined) {
    return;
  }
  if (!Array.isArray(retiredWhy) || retiredWhy.length === 0) {
    fail(`retired_why of ${alertName} must list its removed reasons, or be left out`);
  }
  retiredWhy.forEach((retired) => {
    requireKnownKeys(retired, RETIRED_WHY_KEYS, `a removed reason of ${alertName}`);
    if (!isWhyValue(retired.value)) {
      fail(`a removed reason of ${alertName} must have a value from ` +
           `${FIRST_WHY_VALUE} to ${LAST_WHY_VALUE}`);
    }
    if (!CONSTANT_NAME.test(retired.name ?? "")) {
      fail(`invalid removed reason name in ${alertName}: ${retired.name}`);
    }
    const reuser = why.find(({ value }) => value === retired.value);
    if (reuser !== undefined) {
      fail(`reason ${reuser.name} of ${alertName} takes value ${retired.value}, ` +
           `which the removed reason ${retired.name} had`);
    }
  });
  requireUnique(retiredWhy.map(({ value }) => value), `removed reason value of ${alertName}`);
}

function validateReading(reading, alertName) {
  if (reading === undefined) {
    return null;
  }
  requireKnownKeys(reading, READING_KEYS, `the reading of ${alertName}`);
  requireText(reading.unit, `the unit of the reading of ${alertName}`);
  requireText(reading.of, `the description of the reading of ${alertName}`);
  return { unit: reading.unit, of: reading.of };
}

function validateAlert(alert, subsystems, partKindNames) {
  requireKnownKeys(alert, ALERT_KEYS, `alert ${alert?.name ?? alert?.code}`);
  requireCodeOfAListedGroup(alert.code, alert.name, subsystems);
  if (!CONSTANT_NAME.test(alert.name ?? "")) {
    fail(`invalid alert name: ${alert.name}`);
  }
  if (collidesWithGeneratedCName(alert.name)) {
    fail(`alert name collides with the generated C header: ${alert.name}`);
  }
  const severity = SEVERITIES.find(({ name }) => name === alert.severity);
  if (severity === undefined) {
    fail(`the severity of ${alert.name} must be one of ` +
         `${SEVERITIES.map(({ name }) => name).join(", ")}`);
  }
  if (!partKindNames.includes(alert.parts)) {
    fail(`the parts of ${alert.name} must be one of ${partKindNames.join(", ")}`);
  }
  requireText(alert.title, `the title of ${alert.name}`);
  requireText(alert.check, `the check of ${alert.name}`);
  const why = validateWhy(alert.why, alert.name);
  requireNoRetiredWhyValueInUse(alert.retired_why, why, alert.name);

  return {
    code: alert.code,
    name: alert.name,
    severity: severity.name,
    severityValue: severity.value,
    parts: alert.parts,
    title: alert.title,
    why,
    reading: validateReading(alert.reading, alert.name),
    check: alert.check,
  };
}

function requireAscendingCodes(alerts) {
  alerts.forEach((alert, index) => {
    if (index > 0 && alert.code <= alerts[index - 1].code) {
      fail(`alert ${alert.name} (code ${alert.code}) is out of order: ` +
           "list the alerts by code, each code once");
    }
  });
}

/**
 * The alerts that were removed. Their codes stay taken: a reader with an older catalog
 * would show the removed alert's text for a new alert with its code.
 */
function requireNoRetiredCodeInUse(retired, alerts, subsystems) {
  if (!Array.isArray(retired)) {
    fail("retired must list the removed alerts (the list may be empty)");
  }
  retired.forEach((removed) => {
    requireKnownKeys(removed, RETIRED_ALERT_KEYS, "a removed alert");
    requireCodeOfAListedGroup(removed.code, `the removed alert ${removed.name}`, subsystems);
    if (!CONSTANT_NAME.test(removed.name ?? "")) {
      fail(`invalid removed alert name: ${removed.name}`);
    }
    const reuser = alerts.find(({ code }) => code === removed.code);
    if (reuser !== undefined) {
      fail(`alert ${reuser.name} takes code ${removed.code}, ` +
           `which the removed alert ${removed.name} had`);
    }
    const namesake = alerts.find(({ name }) => name === removed.name);
    if (namesake !== undefined) {
      fail(`alert ${namesake.name} (code ${namesake.code}) takes the name of ` +
           `the removed alert with code ${removed.code}`);
    }
  });
  requireUnique(retired.map(({ code }) => code), "removed alert code");
}

/**
 * Check catalog.json and return it in the shape the generator writes from.
 *
 * An alert's code is its number on the wire. Its first digit is the alert's
 * subsystem and its second the group in that subsystem: what a person checks or
 * fixes. The last two digits only tell the alerts of a group apart: they carry
 * no order and no meaning. Severity and reaction are never part of a code.
 *
 * A code that an alert once had is never given to another: `retired` keeps the
 * codes of the removed alerts, and the catalog is refused when an alert takes
 * one of them.
 */
export function validateAlertCatalog(catalog) {
  if (catalog.catalog_version !== CATALOG_VERSION) {
    fail(`catalog_version must be ${CATALOG_VERSION}`);
  }
  const subsystems = validateSubsystems(catalog.subsystems);
  const partKinds = validatePartKinds(catalog.part_kinds);
  const partKindNames = partKinds.map(({ name }) => name);

  if (!Array.isArray(catalog.alerts) || catalog.alerts.length === 0) {
    fail("alerts must list every alert");
  }
  const alerts = catalog.alerts.map((alert) => validateAlert(alert, subsystems, partKindNames));
  requireAscendingCodes(alerts);
  requireUnique(alerts.map(({ name }) => name), "alert name");
  requireNoRetiredCodeInUse(catalog.retired, alerts, subsystems);

  return {
    alerts,
    alertCount: alerts.length,
    partKinds,
    severities: SEVERITIES,
    subsystems,
  };
}

const codesOf = (entries) => new Set((entries ?? []).map(({ code }) => code));
const valuesOf = (entries) => new Set((entries ?? []).map(({ value }) => value));

/** A code the earlier catalog had given out must still be an alert's, or be listed as removed. */
function requireCodesKept(earlier, catalog) {
  const removedCodes = codesOf(catalog.retired);
  const knownCodes = new Set([...codesOf(catalog.alerts), ...removedCodes]);

  (earlier.retired ?? []).forEach(({ code, name }) => {
    if (!removedCodes.has(code)) {
      fail(`retired no longer lists code ${code} (${name}): a removed alert stays listed`);
    }
  });
  earlier.alerts.forEach(({ code, name }) => {
    if (!knownCodes.has(code)) {
      fail(`code ${code} (${name}) is gone: an alert that is removed is listed in retired`);
    }
  });
}

/** The same for the reason values of one alert that both catalogs have. */
function requireReasonValuesKept(earlierAlert, alert) {
  const removedValues = valuesOf(alert.retired_why);
  const knownValues = new Set([...valuesOf(alert.why), ...removedValues]);

  (earlierAlert.retired_why ?? []).forEach(({ value, name }) => {
    if (!removedValues.has(value)) {
      fail(`retired_why of ${alert.name} no longer lists value ${value} (${name}): ` +
           "a removed reason stays listed");
    }
  });
  (earlierAlert.why ?? []).forEach(({ value, name }) => {
    if (!knownValues.has(value)) {
      fail(`reason value ${value} (${name}) of ${alert.name} is gone: ` +
           "a reason that is removed is listed in retired_why");
    }
  });
}

/**
 * Check that `catalog` accounts for every code and reason value that `earlier`,
 * a catalog it replaces, had given out. Both are catalog.json as written.
 *
 * validateAlertCatalog() refuses a code or a reason value that is listed as
 * removed, but it cannot see an alert that was deleted without being listed.
 * Next to the earlier catalog that shows: each of its codes must still be an
 * alert's or be in `retired`, and each reason value of an alert that is still
 * there must still be a reason's or be in the alert's `retired_why`. An alert
 * or a reason may change its name; its number is what readers know it by.
 */
export function requireNothingForgotten(earlier, catalog) {
  requireCodesKept(earlier, catalog);
  earlier.alerts.forEach((earlierAlert) => {
    const alert = catalog.alerts.find(({ code }) => code === earlierAlert.code);
    const stillAnAlert = (alert !== undefined);
    if (stillAnAlert) {
      requireReasonValuesKept(earlierAlert, alert);
    }
  });
}
