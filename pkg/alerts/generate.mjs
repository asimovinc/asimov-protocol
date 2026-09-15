import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { validateAlertCatalog } from "./schema.mjs";


const catalogPath = new URL("./catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const layout = validateAlertCatalog(catalog);
const json = (value) => JSON.stringify(value);

const pythonAlerts = catalog.alerts.map((alert) => [
  "    {",
  `        "alert_id": ${alert.alert_id},`,
  `        "enum_name": ${json(alert.enum_name)},`,
  `        "identity": ${json(alert.identity)},`,
  `        "severity": ${json(alert.severity)},`,
  `        "severity_value": ${layout.severities.find((item) => item.name === alert.severity).value},`,
  `        "operator_copy": ${json(alert.operator_copy)},`,
  `        "reserved": ${alert.reserved ? "True" : "False"},`,
  "    },",
].join("\n")).join("\n");

writeFileSync(
  new URL("../../gen/python/src/asimov_protocol/_alert_catalog.py", import.meta.url),
  "# Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.\n\n" +
  `ALERT_COUNT = ${layout.alertCount}\n` +
  `ALERTS_PER_SEVERITY = ${layout.alertsPerSeverity}\n` +
  `ERROR_FLAGS_WORD_BITS = ${layout.wordBits}\n` +
  `FAULT_DAMP_LATCHED_FLAG = ${2 ** layout.latchBit}\n\n` +
  `ALERT_CATALOG_DATA = (\n${pythonAlerts}\n)\n`,
);

const typescriptAlerts = catalog.alerts.map((alert) => [
  "  {",
  `    alertId: ${alert.alert_id},`,
  `    enumName: ${json(alert.enum_name)},`,
  `    identity: ${json(alert.identity)},`,
  `    severity: ${json(alert.severity)},`,
  `    severityValue: ${layout.severities.find((item) => item.name === alert.severity).value},`,
  `    operatorCopy: ${json(alert.operator_copy)},`,
  `    reserved: ${alert.reserved},`,
  "  },",
].join("\n")).join("\n");

writeFileSync(
  new URL("../../gen/ts/src/_alert_catalog.generated.ts", import.meta.url),
  "// Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.\n\n" +
  `export const ALERT_COUNT = ${layout.alertCount};\n` +
  `export const ALERTS_PER_SEVERITY = ${layout.alertsPerSeverity};\n` +
  `export const ERROR_FLAGS_WORD_BITS = ${layout.wordBits};\n` +
  `export const FAULT_DAMP_LATCHED_FLAG = ${2 ** layout.latchBit};\n\n` +
  `export const ALERT_CATALOG_DATA = [\n${typescriptAlerts}\n] as const;\n`,
);

const cAlerts = catalog.alerts.map((alert) =>
  `    ${alert.enum_name} = ${alert.alert_id},  /**< ${alert.operator_copy} */`
).join("\n");
const cHeaderDir = new URL("../../gen/c/include/asimov_protocol/", import.meta.url);
mkdirSync(cHeaderDir, { recursive: true });
writeFileSync(
  new URL("alert_catalog.generated.h", cHeaderDir),
  `/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */\n` +
  "#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H\n" +
  "#define ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H\n\n" +
  "typedef enum {\n" +
  "    ALERT_SEVERITY_CRITICAL = 0,\n" +
  "    ALERT_SEVERITY_WARNING = 1,\n" +
  "    ALERT_SEVERITY_INFO = 2\n" +
  "} AlertSeverity_E;\n\n" +
  `#define ALERTS_PER_SEVERITY ${layout.alertsPerSeverity}\n\n` +
  "typedef enum {\n" +
  `${cAlerts}\n` +
  `    ALERT_COUNT = ${layout.alertCount}\n` +
  "} AlertId_E;\n\n" +
  "#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H */\n",
);
