import { readFileSync, writeFileSync } from "node:fs";

import { validateFaultCatalog } from "./schema.mjs";


const catalogPath = new URL("./catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const { wordBits, latchBit, alertShift } = validateFaultCatalog(catalog);

const faults = [...catalog.faults].sort((left, right) => left.alert_id - right.alert_id);
const latchFlag = 2 ** latchBit;
const knownMask = faults.reduce(
  (mask, fault) => mask + 2 ** (alertShift + fault.alert_id),
  latchFlag,
);
const json = (value) => JSON.stringify(value);

const pythonFaults = faults.map((fault) => [
  "    {",
  `        "alert_id": ${fault.alert_id},`,
  `        "bit": ${alertShift + fault.alert_id},`,
  `        "flag": ${2 ** (alertShift + fault.alert_id)},`,
  `        "identity": ${json(fault.identity)},`,
  `        "operator_copy": ${json(fault.operator_copy)},`,
  "    },",
].join("\n")).join("\n");

writeFileSync(
  new URL("../../gen/python/src/asimov_protocol/_fault_catalog.py", import.meta.url),
  `# Generated from pkg/faults/catalog.json by scripts/generate.sh. Do not edit.\n\n` +
  `ERROR_FLAGS_WORD_BITS = ${wordBits}\n` +
  `FAULT_DAMP_LATCHED_FLAG = ${latchFlag}\n` +
  `KNOWN_ERROR_FLAGS_MASK = ${knownMask}\n\n` +
  `FAULT_CATALOG = (\n${pythonFaults}\n)\n`,
);

const typescriptFaults = faults.map((fault) => [
  "  {",
  `    alertId: ${fault.alert_id},`,
  `    bit: ${alertShift + fault.alert_id},`,
  `    flag: ${2 ** (alertShift + fault.alert_id)},`,
  `    identity: ${json(fault.identity)},`,
  `    operatorCopy: ${json(fault.operator_copy)},`,
  "  },",
].join("\n")).join("\n");

writeFileSync(
  new URL("../../gen/ts/src/_fault_catalog.generated.ts", import.meta.url),
  `// Generated from pkg/faults/catalog.json by scripts/generate.sh. Do not edit.\n\n` +
  `export const ERROR_FLAGS_WORD_BITS = ${wordBits};\n` +
  `export const FAULT_DAMP_LATCHED_FLAG = ${latchFlag};\n` +
  `export const KNOWN_ERROR_FLAGS_MASK = ${knownMask};\n\n` +
  `export const FAULT_CATALOG = [\n${typescriptFaults}\n] as const;\n`,
);
