/** Canonical identities and operator copy for firmware alerts. */

import {
  ALERT_CATALOG_DATA,
  ALERT_COUNT,
  ALERTS_PER_SEVERITY,
  AlertId,
} from "./_alert_catalog.generated.js";
import type { AlertIdValue } from "./_alert_catalog.generated.js";


export const AlertSeverity = {
  Critical: 0,
  Warning: 1,
  Info: 2,
} as const;

export type AlertSeverityValue = typeof AlertSeverity[keyof typeof AlertSeverity];

export interface AlertDefinition {
  readonly alertId: number;
  readonly enumName: string;
  readonly identity: string;
  readonly severity: "critical" | "warning" | "info";
  readonly severityValue: AlertSeverityValue;
  readonly operatorCopy: string;
  readonly reserved: boolean;
}

export { ALERT_COUNT, ALERTS_PER_SEVERITY, AlertId };
export type { AlertIdValue };

export const ALERT_CATALOG: readonly AlertDefinition[] = ALERT_CATALOG_DATA;
export const KNOWN_ALERTS: readonly AlertDefinition[] = ALERT_CATALOG.filter(
  (alert) => !alert.reserved,
);

const alertById = new Map(ALERT_CATALOG.map((alert) => [alert.alertId, alert]));

/** Return the shared definition for an alert ID, or undefined if unknown. */
export function getAlertDefinition(alertId: number): AlertDefinition | undefined {
  if (!Number.isSafeInteger(alertId)) {
    throw new TypeError("alertId must be an integer");
  }
  if (alertId < 0 || alertId >= 2 ** 32) {
    throw new RangeError("alertId must fit in uint32");
  }
  return alertById.get(alertId);
}
