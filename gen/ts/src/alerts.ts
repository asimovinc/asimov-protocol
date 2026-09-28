/** Look up firmware alert descriptions in the canonical Protocol catalog. */

import {
  ALERT_CATALOG_DATA,
  ALERT_COUNT,
  AlertId,
  AlertSeverity,
} from "./_alert_catalog.generated.js";
import type {
  AlertIdValue,
  AlertSeverityValue,
} from "./_alert_catalog.generated.js";

export { ALERT_COUNT, AlertId, AlertSeverity };
export type { AlertIdValue, AlertSeverityValue };

const alertById = new Map<number, (typeof ALERT_CATALOG_DATA)[number]>(
  ALERT_CATALOG_DATA.map((alert) => [alert.alertId, alert]),
);

const UNKNOWN_ALERT_DESCRIPTION = "Unrecognized firmware alert ID.";

/** Return the description for one alert ID. */
export function getAlertDefinition(alertId: AlertIdValue): string {
  if (!Number.isSafeInteger(alertId)) {
    throw new TypeError("alertId must be an integer");
  }
  if (alertId < 0 || alertId >= 2 ** 32) {
    throw new RangeError("alertId must fit in uint32");
  }

  return alertById.get(alertId)?.description ?? UNKNOWN_ALERT_DESCRIPTION;
}
