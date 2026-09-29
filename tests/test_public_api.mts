import {
  AlertId,
  type AlertIdValue,
  type ErrorReport,
  getAlertDefinition,
  getErrorReport,
} from "../gen/ts/dist/index.js";


const alertId: AlertIdValue = AlertId.BMS_LOW_SOC;
const description: string = getAlertDefinition(alertId);
const report: ErrorReport = getErrorReport(0);

// The public lookup accepts generated catalog IDs, not arbitrary numbers.
// @ts-expect-error Raw wire values must be narrowed or explicitly cast at their boundary.
getAlertDefinition(48);

void description;
void report;
