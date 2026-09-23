import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { validateAlertCatalog } from "./schema.mjs";


const catalogPath = new URL("./catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const layout = validateAlertCatalog(catalog);
const json = (value) => JSON.stringify(value);
const alertMemberName = (alert) => alert.enum_name.slice("ALERT_".length);

const pythonAlertIds = layout.alerts.map((alert) =>
  `    ${alertMemberName(alert)} = ${alert.alert_id}`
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
const cDescriptions = layout.alerts.map((alert) =>
  `    ${json(alert.description)},`
).join("\n");
const cSeverityValues = layout.alerts.map((alert) =>
  `    ALERT_SEVERITY_${alert.severity.toUpperCase()},`
).join("\n");
const cUnknownFaultDescriptions = Array.from(
  { length: layout.wordBits },
  (_unused, bit) => `    "Unrecognized firmware safety fault (bit ${bit}).",`,
).join("\n");
const cHeaderDir = new URL("../../gen/c/include/asimov_protocol/", import.meta.url);
mkdirSync(cHeaderDir, { recursive: true });
writeFileSync(
  new URL("alert_catalog.generated.h", cHeaderDir),
  `/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */\n` +
  "#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H\n" +
  "#define ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H\n\n" +
  "#include <stdbool.h>\n" +
  "#include <stddef.h>\n" +
  "#include <stdint.h>\n" +
  "#include \"proto/gen/c/asimov_diagnostics.pb.h\"\n\n" +
  "typedef enum {\n" +
  `${cSeverities}\n` +
  "} AlertSeverity_E;\n\n" +
  `#define ALERTS_PER_SEVERITY ${layout.alertsPerSeverity}\n\n` +
  "typedef enum {\n" +
  `${cAlerts}\n` +
  `    ALERT_COUNT = ${layout.alertCount}\n` +
  "} AlertId_E;\n\n" +
  "#define ALERT_DESCRIPTION_MAX_LENGTH 96\n" +
  `#define ERROR_FLAGS_WORD_BITS ${layout.wordBits}\n` +
  `#define ERROR_FLAGS_FIRST_ALERT_BIT ${layout.firstAlertBit}\n` +
  `#define FAULT_DAMP_LATCHED_FLAG UINT32_C(${2 ** layout.latchBit})\n\n` +
  "typedef struct {\n" +
  "    asimov_io_Alert alert;\n" +
  "    char description[ALERT_DESCRIPTION_MAX_LENGTH];\n" +
  "} ResolvedAlert_S;\n\n" +
  "typedef struct {\n" +
  "    uint8_t bit;\n" +
  "    uint32_t flag;\n" +
  "    bool has_alert_id;\n" +
  "    AlertId_E alert_id;\n" +
  "    const char* description;\n" +
  "} SafetyFault_S;\n\n" +
  "typedef struct {\n" +
  "    uint32_t value;\n" +
  "    bool latched;\n" +
  "    SafetyFault_S faults[ERROR_FLAGS_WORD_BITS - 1];\n" +
  "    size_t faults_count;\n" +
  "} ErrorFlagsReport_S;\n\n" +
  "ResolvedAlert_S resolve_alert(asimov_io_Alert alert);\n" +
  "ErrorFlagsReport_S resolve_error_flags(uint32_t value);\n\n" +
  "#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H */\n",
);

writeFileSync(
  new URL("../../gen/c/alert_catalog.generated.c", import.meta.url),
  "/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */\n" +
  "#include \"asimov_protocol/alert_catalog.generated.h\"\n\n" +
  "#include <stdio.h>\n\n" +
  `static const char* const kAlertDescriptions[ALERT_COUNT] = {\n${cDescriptions}\n};\n\n` +
  `static const AlertSeverity_E kAlertSeverities[ALERT_COUNT] = {\n${cSeverityValues}\n};\n\n` +
  `static const char* const kUnknownFaultDescriptions[ERROR_FLAGS_WORD_BITS] = {\n${cUnknownFaultDescriptions}\n};\n\n` +
  "ResolvedAlert_S resolve_alert(asimov_io_Alert alert)\n" +
  "{\n" +
  "    ResolvedAlert_S resolved = { .alert = alert };\n" +
  "    if (alert.id < ALERT_COUNT) {\n" +
  "        resolved.alert.severity = (uint32_t)kAlertSeverities[alert.id];\n" +
  "        (void)snprintf(resolved.description, sizeof(resolved.description),\n" +
  "                       \"%s\", kAlertDescriptions[alert.id]);\n" +
  "    } else {\n" +
  "        (void)snprintf(resolved.description, sizeof(resolved.description),\n" +
  "                       \"Unrecognized firmware alert ID %lu.\",\n" +
  "                       (unsigned long)alert.id);\n" +
  "    }\n" +
  "    return resolved;\n" +
  "}\n\n" +
  "ErrorFlagsReport_S resolve_error_flags(uint32_t value)\n" +
  "{\n" +
  "    ErrorFlagsReport_S report = { .value = value, .latched = value != 0U };\n" +
  "    for (uint8_t bit = 0; bit < ERROR_FLAGS_WORD_BITS; ++bit) {\n" +
  "        const uint32_t flag = UINT32_C(1) << bit;\n" +
  "        if (flag == FAULT_DAMP_LATCHED_FLAG || (value & flag) == 0U) {\n" +
  "            continue;\n" +
  "        }\n" +
  "        SafetyFault_S* fault = &report.faults[report.faults_count++];\n" +
  "        fault->bit = bit;\n" +
  "        fault->flag = flag;\n" +
  "        const int alert_id = (int)bit - ERROR_FLAGS_FIRST_ALERT_BIT;\n" +
  "        if (alert_id >= 0 && alert_id < ALERTS_PER_SEVERITY) {\n" +
  "            fault->has_alert_id = true;\n" +
  "            fault->alert_id = (AlertId_E)alert_id;\n" +
  "            fault->description = kAlertDescriptions[alert_id];\n" +
  "        } else {\n" +
  "            fault->description = kUnknownFaultDescriptions[bit];\n" +
  "        }\n" +
  "    }\n" +
  "    return report;\n" +
  "}\n",
);

writeFileSync(
  new URL("../../gen/c/BUILD.bazel", import.meta.url),
  "# Generated by scripts/generate.sh. Do not edit.\n\n" +
  "load(\"@rules_cc//cc:defs.bzl\", \"cc_library\")\n\n" +
  "package(default_visibility = [\"//visibility:public\"])\n\n" +
  "cc_library(\n" +
  "    name = \"alert_catalog\",\n" +
  "    srcs = [\"alert_catalog.generated.c\"],\n" +
  "    hdrs = [\"include/asimov_protocol/alert_catalog.generated.h\"],\n" +
  "    includes = [\"include\"],\n" +
  "    deps = [\"//:asimov_proto_gen\"],\n" +
  ")\n",
);
