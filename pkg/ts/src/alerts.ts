/**
 * Look up alerts in the catalog: what an alert means and how to show it.
 *
 * An `AlertCondition` on the wire carries numbers only: the alert's `code`, the
 * affected `parts` as bits, a `why` and a `reading`. The catalog gives them
 * their meaning.
 */

import {
  ALERT_CATALOG_DATA,
  ALERT_COUNT,
  AlertId,
  AlertSeverity,
  PART_KIND_DATA,
} from "./_alert_catalog.generated.js";
import type {
  AlertCatalogEntry,
  AlertIdValue,
  AlertSeverityValue,
} from "./_alert_catalog.generated.js";

export { ALERT_COUNT, AlertId, AlertSeverity };
export type { AlertIdValue, AlertSeverityValue };

/** What the catalog says about one alert. */
export type AlertDefinition = AlertCatalogEntry;

/** `AlertCondition.parts` is a uint32: one bit per part. */
const PARTS_FIELD_BITS = 32;
const UINT32_LIMIT = 2 ** 32;

const definitionByCode = new Map<number, AlertDefinition>(
  ALERT_CATALOG_DATA.map((definition) => [definition.code, definition]),
);

/**
 * The names the catalog itself gives to the parts of a kind (firmware threads,
 * battery protections). Empty for a kind whose names depend on the robot.
 */
const partNamesByKind = new Map<string, readonly string[]>(
  PART_KIND_DATA.map((kind) => [kind.name, kind.names]),
);

function requireUint32(value: number, what: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${what} must be an integer`);
  }
  if (value < 0 || value >= UINT32_LIMIT) {
    throw new RangeError(`${what} must fit in uint32`);
  }
}

/**
 * The catalog's entry for an alert code, or undefined for a code it does not have.
 *
 * A newer firmware can send a code this catalog does not know yet. Show such an
 * alert by its number; do not drop it.
 */
export function getAlertDefinition(code: number): AlertDefinition | undefined {
  requireUint32(code, "code");
  return definitionByCode.get(code);
}

/** The numbers of the bits set in `AlertCondition.parts`, lowest first. */
export function partBits(parts: number): number[] {
  requireUint32(parts, "parts");
  const bits: number[] = [];
  for (let bit = 0; bit < PARTS_FIELD_BITS; bit += 1) {
    // Division, not a shift: JavaScript shifts work on signed 32-bit numbers.
    if (Math.floor(parts / 2 ** bit) % 2 === 1) {
      bits.push(bit);
    }
  }
  return bits;
}

/**
 * Name the parts whose bits are set in `AlertCondition.parts`.
 *
 * The catalog names the parts of some kinds itself (firmware threads, battery
 * protections). The names of motors, joints and buses depend on the robot: pass
 * them in `names`, indexed by bit. A part without a name is shown as its kind
 * and number ("motor 7").
 */
export function partLabels(
  definition: AlertDefinition,
  parts: number,
  names: readonly string[] = [],
): string[] {
  const catalogNames = partNamesByKind.get(definition.parts) ?? [];
  const knownNames = catalogNames.length > 0 ? catalogNames : names;
  const kindLabel = definition.parts.split("_").join(" ");
  return partBits(parts).map((bit) => knownNames[bit] ?? `${kindLabel} ${bit}`);
}

/**
 * The sentence for one value of `AlertCondition.why`.
 *
 * Undefined when the alert does not list that value: 0 for an alert that has
 * only one reason, or a value from a newer catalog.
 */
export function whyText(definition: AlertDefinition, why: number): string | undefined {
  return definition.why.find((reason) => reason.value === why)?.text;
}
