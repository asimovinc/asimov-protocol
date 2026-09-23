/** Resolve firmware alerts against the canonical Protocol catalog. */

import {
  ALERT_CATALOG_DATA,
  ALERT_COUNT,
  AlertId,
} from "./_alert_catalog.generated.js";
import type { AlertIdValue } from "./_alert_catalog.generated.js";
import { Alert } from "./v1/asimov_diagnostics_pb.js";


export const AlertSeverity = {
  Critical: 0,
  Warning: 1,
  Info: 2,
} as const;

export type AlertSeverityValue = typeof AlertSeverity[keyof typeof AlertSeverity];

export interface ResolvedAlert {
  readonly alert: Alert;
  readonly description: string;
}

export { ALERT_COUNT, AlertId };
export type { AlertIdValue };

const alertById = new Map<number, (typeof ALERT_CATALOG_DATA)[number]>(
  ALERT_CATALOG_DATA.map((alert) => [alert.alertId, alert]),
);

/** Return a copy of an alert with canonical severity and description. */
export function resolveAlert(alert: Alert): ResolvedAlert {
  if (!Number.isSafeInteger(alert.id)) {
    throw new TypeError("alert.id must be an integer");
  }
  if (alert.id < 0 || alert.id >= 2 ** 32) {
    throw new RangeError("alert.id must fit in uint32");
  }

  const resolved = new Alert(alert);
  const definition = alertById.get(alert.id);
  if (definition === undefined) {
    return {
      alert: resolved,
      description: `Unrecognized firmware alert ID ${alert.id}.`,
    };
  }
  resolved.severity = definition.severityValue;
  return { alert: resolved, description: definition.description };
}
