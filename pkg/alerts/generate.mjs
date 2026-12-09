/**
 * Write the alert catalog (catalog.json) as C, Python and TypeScript.
 *
 * scripts/generate.sh runs this. Each language gets the alert codes as named
 * constants and the catalog as rows; the lookup functions that read the rows
 * are maintained by hand in pkg/{c,python,ts}.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { validateAlertCatalog } from "./schema.mjs";

const GENERATED_NOTE = "Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.";

const catalog = validateAlertCatalog(
  JSON.parse(readFileSync(new URL("./catalog.json", import.meta.url), "utf8")),
);

/** A text as a string literal. JSON's form is also valid C, Python and TypeScript. */
const quoted = (text) => JSON.stringify(text);

/** "front-end chip error" -> "FRONT_END_CHIP_ERROR" */
const constantName = (text) => text.toUpperCase().replace(/[^A-Z0-9]+/g, "_");

/** "battery_protection" -> "BatteryProtection" */
const typeName = (text) => text
  .split("_")
  .map((word) => word[0].toUpperCase() + word.slice(1))
  .join("");

/** Part kinds whose parts have fixed names (firmware threads, battery protections). */
const partKindsWithNames = catalog.partKinds.filter(({ names }) => names.length > 0);

const alertsWithReasons = catalog.alerts.filter(({ why }) => why.length > 0);


// ---------------------------------------------------------------- Python

function pythonLiteral(value) {
  if (value === null) {
    return "None";
  }
  if (Array.isArray(value)) {
    return `(${value.map((item) => `${pythonLiteral(item)},`).join(" ")})`;
  }
  if (typeof value === "object") {
    const items = Object.entries(value).map(([key, item]) => `${quoted(key)}: ${pythonLiteral(item)}`);
    return `{${items.join(", ")}}`;
  }
  return typeof value === "string" ? quoted(value) : String(value);
}

function pythonRow(row) {
  const lines = Object.entries(row).map(([key, value]) => `        ${quoted(key)}: ${pythonLiteral(value)},`);
  return ["    {", ...lines, "    },"].join("\n");
}

const pythonAlertRows = catalog.alerts.map((alert) => pythonRow({
  code: alert.code,
  name: alert.name,
  severity: alert.severity,
  parts: alert.parts,
  title: alert.title,
  why: alert.why,
  reading: alert.reading,
  check: alert.check,
}));

writeFileSync(
  new URL("../../gen/python/src/asimov_protocol/_alert_catalog.py", import.meta.url),
  [
    `# ${GENERATED_NOTE}`,
    "",
    "from enum import IntEnum",
    "",
    "",
    "class AlertSeverity(IntEnum):",
    '    """How serious an alert is, most serious first. For display: it decides nothing on the robot."""',
    "",
    ...catalog.severities.map(({ name, value }) => `    ${name.toUpperCase()} = ${value}`),
    "",
    "",
    "class AlertId(IntEnum):",
    '    """The alert codes carried by ``AlertCondition.code``."""',
    "",
    ...catalog.alerts.map(({ name, code }) => `    ${name} = ${code}`),
    "",
    "",
    `ALERT_COUNT = ${catalog.alertCount}`,
    "",
    "PART_KIND_DATA = (",
    ...catalog.partKinds.map(pythonRow),
    ")",
    "",
    "ALERT_CATALOG_DATA = (",
    ...pythonAlertRows,
    ")",
    "",
  ].join("\n"),
);


// ---------------------------------------------------------------- TypeScript

const typescriptRows = (rows) => JSON.stringify(rows, null, 2);

writeFileSync(
  new URL("../../gen/ts/src/_alert_catalog.generated.ts", import.meta.url),
  [
    `// ${GENERATED_NOTE}`,
    "",
    "/** How serious an alert is, most serious first. For display: it decides nothing on the robot. */",
    "export const AlertSeverity = {",
    ...catalog.severities.map(({ name, value }) => `  ${typeName(name)}: ${value},`),
    "} as const;",
    "export type AlertSeverityValue = typeof AlertSeverity[keyof typeof AlertSeverity];",
    `export type AlertSeverityName = ${catalog.severities.map(({ name }) => quoted(name)).join(" | ")};`,
    "",
    "/** The alert codes carried by `AlertCondition.code`. */",
    "export const AlertId = {",
    ...catalog.alerts.map(({ name, code }) => `  ${name}: ${code},`),
    "} as const;",
    "export type AlertIdValue = typeof AlertId[keyof typeof AlertId];",
    "",
    `export const ALERT_COUNT = ${catalog.alertCount};`,
    "",
    `export type AlertPartKindName = ${catalog.partKinds.map(({ name }) => quoted(name)).join(" | ")};`,
    "",
    "export interface PartKindEntry {",
    "  readonly name: AlertPartKindName;",
    "  readonly meaning: string;",
    "  readonly names: readonly string[];",
    "}",
    "",
    "export interface AlertReasonEntry {",
    "  readonly value: number;",
    "  readonly name: string;",
    "  readonly text: string;",
    "}",
    "",
    "export interface AlertCatalogEntry {",
    "  readonly code: number;",
    "  readonly name: string;",
    "  readonly severity: AlertSeverityName;",
    "  readonly parts: AlertPartKindName;",
    "  readonly title: string;",
    "  readonly why: readonly AlertReasonEntry[];",
    "  readonly reading: { readonly unit: string; readonly of: string } | null;",
    "  readonly check: string;",
    "}",
    "",
    `export const PART_KIND_DATA: readonly PartKindEntry[] = ${typescriptRows(catalog.partKinds)};`,
    "",
    `export const ALERT_CATALOG_DATA: readonly AlertCatalogEntry[] = ${typescriptRows(
      catalog.alerts.map(({ severityValue: _unused, ...row }) => row),
    )};`,
    "",
  ].join("\n"),
);


// ---------------------------------------------------------------- C

/** Lines of a C enum's members: every line but the last ends with a comma. */
function cEnumMembers(members) {
  return members.map(({ name, value, comment }, index) => {
    const comma = index === members.length - 1 ? "" : ",";
    const note = comment === undefined ? "" : `  /**< ${comment} */`;
    return `    ${name} = ${value}${comma}${note}`;
  });
}

const cPartKindName = (partKindName) => `ALERT_PARTS_${constantName(partKindName)}`;

const cNamedPartEnums = partKindsWithNames.flatMap((partKind) => {
  const prefix = `ALERT_${constantName(partKind.name)}`;
  const members = partKind.names.map((name, bit) => ({
    name: `${prefix}_${constantName(name)}`,
    value: bit,
    comment: name,
  }));
  members.push({ name: `${prefix}_COUNT`, value: partKind.names.length });
  return [
    `/** The bit of each part of kind "${partKind.name}" in an alert's parts. */`,
    "typedef enum {",
    ...cEnumMembers(members),
    `} Alert${typeName(partKind.name)}Part_E;`,
    "",
  ];
});

/** The constant for an alert's code on the wire: "MOTOR_SILENT" -> "ALERT_CODE_MOTOR_SILENT". */
const cCodeName = (alertName) => `ALERT_CODE_${alertName}`;

const cReasonName = (alert, reason) => `ALERT_WHY_${alert.name}_${reason.name}`;

const cReasonMembers = alertsWithReasons.flatMap((alert) =>
  alert.why.map((reason) => ({
    name: cReasonName(alert, reason),
    value: reason.value,
    comment: reason.text,
  })),
);

const cHeaderDir = new URL("../../gen/c/include/asimov_protocol/", import.meta.url);
mkdirSync(cHeaderDir, { recursive: true });
writeFileSync(
  new URL("alert_catalog.generated.h", cHeaderDir),
  [
    `/* ${GENERATED_NOTE} */`,
    "#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H",
    "#define ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H",
    "",
    "/** How serious an alert is, most serious first. For display: it decides nothing on the robot. */",
    "typedef enum {",
    ...cEnumMembers(catalog.severities.map(({ name, value }) => ({
      name: `ALERT_SEVERITY_${name.toUpperCase()}`,
      value,
    }))),
    "} AlertSeverity_E;",
    "",
    "/** What the bits of an alert's parts name. */",
    "typedef enum {",
    ...cEnumMembers(catalog.partKinds.map((partKind, index) => ({
      name: cPartKindName(partKind.name),
      value: index,
      comment: partKind.meaning,
    }))),
    "} AlertPartKind_E;",
    "",
    ...cNamedPartEnums,
    "/**",
    " * The alerts, by name. The value of ALERT_X is the row of that alert in",
    " * ALERT_CATALOG_DATA: the alerts are numbered from 0 in order of their codes.",
    " *",
    " * It is not the alert's code on the wire, and it changes when the catalog gets an",
    " * alert with a lower code. Never send it, store it or compare it with",
    " * AlertCondition.code: the code of ALERT_X is ALERT_CODE_X.",
    " */",
    "typedef enum {",
    ...cEnumMembers(catalog.alerts.map(({ name, code, title }, row) => ({
      name: `ALERT_${name}`,
      value: row,
      comment: `${code}: ${title}`,
    }))),
    "} AlertId_E;",
    "",
    `#define ALERT_COUNT ${catalog.alertCount}  /**< Alerts in the catalog, and rows in ALERT_CATALOG_DATA. */`,
    "",
    "/** The alert codes: AlertCondition.code on the wire. */",
    "enum {",
    ...cEnumMembers(catalog.alerts.map(({ name, code }) => ({
      name: cCodeName(name),
      value: code,
    }))),
    "};",
    "",
    "/** The reason (why) of an alert that has only one. */",
    "#define ALERT_WHY_ONLY_REASON 0",
    "",
    "/** The reasons (why) of each alert that has more than one. */",
    "enum {",
    ...cEnumMembers(cReasonMembers),
    "};",
    "",
    "#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H */",
    "",
  ].join("\n"),
);

writeFileSync(
  new URL("../../gen/c/alert_catalog_data.generated.h", import.meta.url),
  [
    `/* ${GENERATED_NOTE} */`,
    "#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H",
    "#define ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H",
    "",
    '#include "asimov_protocol/alert_catalog.h"',
    "",
    "/* One row per alert, in order of code: the row of ALERT_X is ALERT_CATALOG_DATA[ALERT_X]. */",
    "extern const AlertCatalogEntry_S ALERT_CATALOG_DATA[ALERT_COUNT];",
    "",
    "#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H */",
    "",
  ].join("\n"),
);

const cReasonTableName = (alert) => `REASONS_OF_${alert.name}`;

const cReasonTables = alertsWithReasons.flatMap((alert) => [
  `static const AlertReasonEntry_S ${cReasonTableName(alert)}[] = {`,
  ...alert.why.map((reason) =>
    `    { .value = ${cReasonName(alert, reason)}, .name = ${quoted(reason.name)}, ` +
    `.text = ${quoted(reason.text)} },`),
  "};",
  "",
]);

const cAlertRows = catalog.alerts.flatMap((alert) => [
  `    [ALERT_${alert.name}] = {`,
  `        .code = ${cCodeName(alert.name)},`,
  `        .name = ${quoted(alert.name)},`,
  `        .severity = ALERT_SEVERITY_${alert.severity.toUpperCase()},`,
  `        .parts = ${cPartKindName(alert.parts)},`,
  `        .title = ${quoted(alert.title)},`,
  `        .reading_unit = ${alert.reading === null ? "NULL" : quoted(alert.reading.unit)},`,
  `        .reasons = ${alert.why.length === 0 ? "NULL" : cReasonTableName(alert)},`,
  `        .reasons_count = ${alert.why.length},`,
  "    },",
]);

writeFileSync(
  new URL("../../gen/c/alert_catalog_data.generated.c", import.meta.url),
  [
    `/* ${GENERATED_NOTE} */`,
    '#include "alert_catalog_data.generated.h"',
    "",
    "#include <stddef.h>",
    "",
    ...cReasonTables,
    "const AlertCatalogEntry_S ALERT_CATALOG_DATA[ALERT_COUNT] = {",
    ...cAlertRows,
    "};",
    "",
  ].join("\n"),
);
