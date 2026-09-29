import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { validateAlertCatalog } from "./schema.mjs";


const catalogPath = new URL("./catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const layout = validateAlertCatalog(catalog);
const json = (value) => JSON.stringify(value);
const alertMemberName = (alert) => alert.enum_name.slice("ALERT_".length);
const criticalAlertById = new Map(
  layout.criticalAlerts.map((alert) => [alert.alert_id, alert]),
);

const pythonAlertIds = layout.alerts.map((alert) =>
  `    ${alertMemberName(alert)} = ${alert.alert_id}`
).join("\n");
const pythonSeverities = layout.severities.map((severity) =>
  `    ${severity.name.toUpperCase()} = ${severity.value}`
).join("\n");

const pythonAlerts = layout.alerts.map((alert) => [
  "    {",
  `        "alert_id": ${alert.alert_id},`,
  `        "severity_value": ${alert.severity_value},`,
  `        "description": ${json(alert.description)},`,
  "    },",
].join("\n")).join("\n");

writeFileSync(
  new URL("../../gen/python/src/asimov_protocol/_alert_catalog.py", import.meta.url),
  "# Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.\n\n" +
  "from enum import IntEnum\n\n\n" +
  "class AlertSeverity(IntEnum):\n" +
  "    \"\"\"Wire values carried by ``Alert.severity``.\"\"\"\n\n" +
  `${pythonSeverities}\n\n\n` +
  "class AlertId(IntEnum):\n" +
  "    \"\"\"Stable IDs carried by ``Alert.id``.\"\"\"\n\n" +
  `${pythonAlertIds}\n\n\n` +
  `ALERT_COUNT = ${layout.alertCount}\n` +
  `ALERTS_PER_SEVERITY = ${layout.alertsPerSeverity}\n` +
  `ERROR_FLAGS_WORD_BITS = ${layout.wordBits}\n` +
  `ERROR_FLAGS_FIRST_ALERT_BIT = ${layout.firstAlertBit}\n` +
  `FAULT_DAMP_LATCHED_FLAG = ${2 ** layout.latchBit}\n\n` +
  `ALERT_CATALOG_DATA = (\n${pythonAlerts}\n)\n`,
);

const typescriptAlertIds = layout.alerts.map((alert) =>
  `  ${alertMemberName(alert)}: ${alert.alert_id},`
).join("\n");
const typescriptSeverities = layout.severities.map((severity) =>
  `  ${severity.name[0].toUpperCase()}${severity.name.slice(1)}: ${severity.value},`
).join("\n");

const typescriptAlerts = layout.alerts.map((alert) => [
  "  {",
  `    alertId: ${alert.alert_id},`,
  `    severityValue: ${alert.severity_value},`,
  `    description: ${json(alert.description)},`,
  "  },",
].join("\n")).join("\n");

writeFileSync(
  new URL("../../gen/ts/src/_alert_catalog.generated.ts", import.meta.url),
  "// Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.\n\n" +
  `export const AlertSeverity = {\n${typescriptSeverities}\n} as const;\n` +
  "export type AlertSeverityValue = " +
  "typeof AlertSeverity[keyof typeof AlertSeverity];\n\n" +
  `export const AlertId = {\n${typescriptAlertIds}\n} as const;\n` +
  "export type AlertIdValue = typeof AlertId[keyof typeof AlertId];\n\n" +
  `export const ALERT_COUNT = ${layout.alertCount};\n` +
  `export const ALERTS_PER_SEVERITY = ${layout.alertsPerSeverity};\n` +
  `export const ERROR_FLAGS_WORD_BITS = ${layout.wordBits};\n` +
  `export const ERROR_FLAGS_FIRST_ALERT_BIT = ${layout.firstAlertBit};\n` +
  `export const FAULT_DAMP_LATCHED_FLAG = ${2 ** layout.latchBit};\n\n` +
  `export const ALERT_CATALOG_DATA = [\n${typescriptAlerts}\n] as const;\n`,
);

const cSeverities = layout.severities.map((severity, index) => {
  const suffix = index === layout.severities.length - 1 ? "" : ",";
  return `    ALERT_SEVERITY_${severity.name.toUpperCase()} = ${severity.value}${suffix}`;
}).join("\n");
const cAlerts = layout.alerts.map((alert) =>
  `    ${alert.enum_name} = ${alert.alert_id},  /**< ${alert.description} */`
).join("\n");
const cAlertRows = layout.alerts.map((alert) => [
  "    {",
  `        .alert_id = ${alert.enum_name},`,
  `        .severity = ALERT_SEVERITY_${alert.severity.toUpperCase()},`,
  `        .description = ${json(alert.description)},`,
  "    },",
].join("\n")).join("\n");
const cErrorFlagRows = Array.from({ length: layout.wordBits }, (_unused, bit) => {
  const alertId = bit - layout.firstAlertBit;
  const alert = criticalAlertById.get(alertId) ?? null;
  const description = bit === layout.latchBit
    ? "Firmware entered DAMP."
    : alert?.description ?? `Unrecognized firmware safety fault (bit ${bit}).`;
  return [
    "    {",
    `        .bit = ${bit},`,
    `        .flag = UINT32_C(1) << ${bit},`,
    `        .has_alert_id = ${alert === null ? "false" : "true"},`,
    `        .alert_id = ${alert === null ? "ALERT_COUNT" : alert.enum_name},`,
    `        .description = ${json(description)},`,
    "    },",
  ].join("\n");
}).join("\n");
const cHeaderDir = new URL("../../gen/c/include/asimov_protocol/", import.meta.url);
mkdirSync(cHeaderDir, { recursive: true });
writeFileSync(
  new URL("alert_catalog.generated.h", cHeaderDir),
  `/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */\n` +
  "#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H\n" +
  "#define ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H\n\n" +
  "#include <stdint.h>\n\n" +
  "typedef enum {\n" +
  `${cSeverities}\n` +
  "} AlertSeverity_E;\n\n" +
  `#define ALERTS_PER_SEVERITY ${layout.alertsPerSeverity}\n\n` +
  "typedef enum {\n" +
  `${cAlerts}\n` +
  "} AlertId_E;\n\n" +
  `#define ALERT_COUNT ${layout.alertCount}\n` +
  `#define ERROR_FLAGS_WORD_BITS ${layout.wordBits}\n` +
  `#define ERROR_FLAGS_FIRST_ALERT_BIT ${layout.firstAlertBit}\n` +
  "/*\n" +
  " * UINT32_C gives mask literals an unsigned 32-bit type before shifting.\n" +
  " * This keeps high error_flags bits, including bit 31, defined on targets\n" +
  " * where a plain literal would otherwise use a signed or narrower type.\n" +
  " */\n" +
  `#define FAULT_DAMP_LATCHED_FLAG UINT32_C(${2 ** layout.latchBit})\n\n` +
  "#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H */\n",
);

writeFileSync(
  new URL("../../gen/c/BUILD.bazel", import.meta.url),
  'load("@rules_cc//cc:defs.bzl", "cc_library")\n\n' +
  'package(default_visibility = ["//visibility:public"])\n\n' +
  'cc_library(\n' +
  '    name = "alert_catalog",\n' +
  '    srcs = [\n' +
  '        "alert_catalog.c",\n' +
  '        "alert_catalog_data.generated.c",\n' +
  '        "alert_catalog_data.generated.h",\n' +
  '    ],\n' +
  '    hdrs = [\n' +
  '        "include/asimov_protocol/alert_catalog.generated.h",\n' +
  '        "include/asimov_protocol/alert_catalog.h",\n' +
  '    ],\n' +
  '    includes = ["include"],\n' +
  ')\n',
);

writeFileSync(
  new URL("../../gen/c/alert_catalog_data.generated.h", import.meta.url),
  "/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */\n" +
  "#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H\n" +
  "#define ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H\n\n" +
  "#include <stdbool.h>\n" +
  "#include <stdint.h>\n\n" +
  "#include \"asimov_protocol/alert_catalog.generated.h\"\n\n" +
  "typedef struct {\n" +
  "    AlertId_E alert_id;\n" +
  "    AlertSeverity_E severity;\n" +
  "    const char* description;\n" +
  "} AlertCatalogEntry_S;\n\n" +
  "typedef struct {\n" +
  "    uint8_t bit;\n" +
  "    uint32_t flag;\n" +
  "    bool has_alert_id;\n" +
  "    AlertId_E alert_id;\n" +
  "    const char* description;\n" +
  "} ErrorFlagCatalogEntry_S;\n\n" +
  "extern const AlertCatalogEntry_S ALERT_CATALOG_DATA[ALERT_COUNT];\n" +
  "extern const ErrorFlagCatalogEntry_S ERROR_FLAG_CATALOG_DATA[ERROR_FLAGS_WORD_BITS];\n\n" +
  "#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_DATA_GENERATED_H */\n",
);

writeFileSync(
  new URL("../../gen/c/alert_catalog_data.generated.c", import.meta.url),
  "/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */\n" +
  "#include \"alert_catalog_data.generated.h\"\n\n" +
  `const AlertCatalogEntry_S ALERT_CATALOG_DATA[ALERT_COUNT] = {\n${cAlertRows}\n};\n\n` +
  `const ErrorFlagCatalogEntry_S ERROR_FLAG_CATALOG_DATA[ERROR_FLAGS_WORD_BITS] = {\n${cErrorFlagRows}\n};\n`,
);
