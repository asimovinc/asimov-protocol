/** Stable identities and operator copy for RobotState.errorFlags. */

import {
  ERROR_FLAGS_FIRST_ALERT_BIT,
  ERROR_FLAGS_WORD_BITS,
  FAULT_DAMP_LATCHED_FLAG,
} from "./_alert_catalog.generated.js";
import { ALERT_CATALOG, AlertSeverity } from "./alerts.js";


export interface SafetyFault {
  readonly bit: number;
  readonly flag: number;
  readonly identity: string;
  readonly operatorCopy: string;
  readonly alertId: number | null;
  readonly known: boolean;
}

export interface ErrorFlagsReport {
  readonly value: number;
  readonly latched: boolean;
  readonly latchFlagSet: boolean;
  readonly faults: readonly SafetyFault[];
  readonly unknownFlags: number;
}

export {
  ERROR_FLAGS_FIRST_ALERT_BIT,
  ERROR_FLAGS_WORD_BITS,
  FAULT_DAMP_LATCHED_FLAG,
};

export const KNOWN_SAFETY_FAULTS: readonly SafetyFault[] = ALERT_CATALOG
  .filter(
    (alert) => alert.severityValue === AlertSeverity.Critical && !alert.reserved,
  )
  .map((alert) => ({
    bit: ERROR_FLAGS_FIRST_ALERT_BIT + alert.alertId,
    flag: 2 ** (ERROR_FLAGS_FIRST_ALERT_BIT + alert.alertId),
    identity: alert.identity,
    operatorCopy: alert.operatorCopy,
    alertId: alert.alertId,
    known: true,
  }));

export const KNOWN_ERROR_FLAGS_MASK = KNOWN_SAFETY_FAULTS.reduce(
  (mask, fault) => mask + fault.flag,
  FAULT_DAMP_LATCHED_FLAG,
);

const knownFaultByFlag = new Map(
  KNOWN_SAFETY_FAULTS.map((fault) => [fault.flag, fault]),
);

/** Decode a sticky firmware safety latch without guessing future bits. */
export function decodeErrorFlags(value: number): ErrorFlagsReport {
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
  let unknownFlags = 0;

  for (let bit = 0; bit < ERROR_FLAGS_WORD_BITS; bit += 1) {
    const flag = 2 ** bit;
    if (flag === FAULT_DAMP_LATCHED_FLAG || !hasFlag(flag)) continue;

    const knownFault = knownFaultByFlag.get(flag);
    if (knownFault) {
      faults.push(knownFault);
      continue;
    }

    unknownFlags += flag;
    faults.push({
      bit,
      flag,
      identity: `unknown_bit_${bit}`,
      operatorCopy: `Unrecognized firmware safety fault (bit ${bit}).`,
      alertId: null,
      known: false,
    });
  }

  return {
    value,
    latched: value !== 0,
    latchFlagSet: hasFlag(FAULT_DAMP_LATCHED_FLAG),
    faults,
    unknownFlags,
  };
}
