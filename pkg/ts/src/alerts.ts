/** Look up firmware alert descriptions in the canonical Protocol catalog. */

import {
  ALERT_CATALOG_DATA,
  ALERT_COUNT,
  AlertId,
} from "./_alert_catalog.generated.js";
import type { AlertIdValue } from "./_alert_catalog.generated.js";
export const AlertSeverity = {
  Critical: 0,
  Warning: 1,
  Info: 2,
} as const;

export type AlertSeverityValue = typeof AlertSeverity[keyof typeof AlertSeverity];

export { ALERT_COUNT, AlertId };
export type { AlertIdValue };

const alertById = new Map<number, (typeof ALERT_CATALOG_DATA)[number]>(
  ALERT_CATALOG_DATA.map((alert) => [alert.alertId, alert]),
);

const UNKNOWN_ALERT_DESCRIPTION = "Unrecognized firmware alert ID.";

/** Return the description for one uint32 alert ID. */
export function getAlertDefinition(alertId: number): string {
  if (!Number.isSafeInteger(alertId)) {
    throw new TypeError("alertId must be an integer");
  }
  if (alertId < 0 || alertId >= 2 ** 32) {
    throw new RangeError("alertId must fit in uint32");
  }

  return alertById.get(alertId)?.description ?? UNKNOWN_ALERT_DESCRIPTION;
}
