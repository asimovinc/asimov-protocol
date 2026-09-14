/** Validation for the hand-maintained RobotState.error_flags catalog. */


export function validateFaultCatalog(catalog) {
  const {
    word_bits: wordBits,
    latch_bit: latchBit,
    alert_shift: alertShift,
    critical_alert_slots: criticalAlertSlots,
  } = catalog;
  if (!Number.isInteger(wordBits) || wordBits !== 32) {
    throw new Error("fault catalog word_bits must be 32");
  }
  if (!Number.isInteger(latchBit) || latchBit !== 0) {
    throw new Error("fault catalog latch_bit must be 0");
  }
  if (!Number.isInteger(alertShift) || alertShift !== 1) {
    throw new Error("fault catalog alert_shift must be 1");
  }
  // Firmware PR #52 allocates exactly AlertId_E 0..15 to wire bits 1..16.
  // Changing that layout requires an explicit matching Protocol source change.
  if (!Number.isInteger(criticalAlertSlots) || criticalAlertSlots !== 16) {
    throw new Error("fault catalog critical_alert_slots must be 16");
  }
  if (alertShift + criticalAlertSlots > wordBits) {
    throw new Error("critical alert slots exceed the uint32 word");
  }
  if (!Array.isArray(catalog.faults)) {
    throw new Error("fault catalog faults must be an array");
  }

  const alertIds = new Set();
  const identities = new Set();
  for (const fault of catalog.faults) {
    if (!Number.isInteger(fault.alert_id) || fault.alert_id < 0 ||
        fault.alert_id >= criticalAlertSlots) {
      throw new Error(
        `invalid alert_id: ${fault.alert_id}; expected 0..${criticalAlertSlots - 1}`,
      );
    }
    if (!/^[a-z][a-z0-9_]*$/.test(fault.identity)) {
      throw new Error(`invalid fault identity: ${fault.identity}`);
    }
    // Decoders synthesize this namespace for wire bits absent from the catalog.
    // Reserving it keeps one identity from meaning both a known and future fault.
    if (/^unknown_bit_\d+$/.test(fault.identity)) {
      throw new Error(`reserved fault identity: ${fault.identity}`);
    }
    if (!fault.operator_copy || typeof fault.operator_copy !== "string") {
      throw new Error(`missing operator copy for ${fault.identity}`);
    }
    if (alertIds.has(fault.alert_id) || identities.has(fault.identity)) {
      throw new Error(`duplicate fault catalog entry: ${fault.identity}`);
    }
    alertIds.add(fault.alert_id);
    identities.add(fault.identity);
  }

  return { wordBits, latchBit, alertShift, criticalAlertSlots };
}
