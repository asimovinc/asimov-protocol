/** Resolve RobotState.errorFlags against the canonical Protocol catalog. */

import {
  ERROR_FLAGS_FIRST_ALERT_BIT,
  ERROR_FLAGS_WORD_BITS,
  FAULT_DAMP_LATCHED_FLAG,
} from "./_alert_catalog.generated.js";
import { ALERT_CATALOG_DATA } from "./_alert_catalog.generated.js";
import { AlertSeverity } from "./alerts.js";
import type { AlertIdValue } from "./alerts.js";


export interface SafetyFault {
  readonly bit: number;
  readonly flag: number;
  readonly alertId: AlertIdValue | null;
  readonly description: string;
}

export interface ErrorFlagsReport {
  readonly value: number;
  readonly latched: boolean;
  readonly faults: readonly SafetyFault[];
}

const criticalByAlertId = new Map<number, (typeof ALERT_CATALOG_DATA)[number]>(
  ALERT_CATALOG_DATA
    .filter((alert) => alert.severityValue === AlertSeverity.Critical)
    .map((alert) => [alert.alertId, alert]),
);

/** Resolve a sticky firmware safety word into ordered fault descriptions. */
export function resolveErrorFlags(value: number): ErrorFlagsReport {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError("errorFlags must be an integer");
  }
  if (value < 0 || value >= 2 ** ERROR_FLAGS_WORD_BITS) {
    throw new RangeError("errorFlags must fit in uint32");
  }

  // JavaScript bitwise operators coerce bit 31 to a signed int. Arithmetic keeps
  // the full uint32 value exact and makes future high bits deterministic.
  const hasFlag = (flag: number) => Math.floor(value / flag) % 2 === 1;
  const faults: SafetyFault[] = [];

  for (let bit = 0; bit < ERROR_FLAGS_WORD_BITS; bit += 1) {
    const flag = 2 ** bit;
    if (flag === FAULT_DAMP_LATCHED_FLAG || !hasFlag(flag)) continue;

    const alertId = bit - ERROR_FLAGS_FIRST_ALERT_BIT;
    const definition = criticalByAlertId.get(alertId);
    faults.push({
      bit,
      flag,
      alertId: definition === undefined ? null : alertId as AlertIdValue,
      description: definition?.description ??
        `Unrecognized firmware safety fault (bit ${bit}).`,
    });
  }

  return {
    value,
    latched: hasFlag(FAULT_DAMP_LATCHED_FLAG),
    faults,
  };
}
