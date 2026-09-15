/** Validation for the canonical Asimov wire alert catalog. */


const EXPECTED_SEVERITIES = ["critical", "warning", "info"];


export function validateAlertCatalog(catalog) {
  const {
    catalog_version: catalogVersion,
    alert_count: alertCount,
    alerts_per_severity: alertsPerSeverity,
    severities,
    error_flags: errorFlags,
  } = catalog;

  if (catalogVersion !== 1) {
    throw new Error("alert catalog catalog_version must be 1");
  }
  if (alertCount !== 48 || alertsPerSeverity !== 16) {
    throw new Error("alert catalog must define 48 slots in three groups of 16");
  }
  if (!Array.isArray(severities) || severities.length !== 3) {
    throw new Error("alert catalog must define critical, warning, and info severities");
  }

  severities.forEach((severity, index) => {
    const expectedName = EXPECTED_SEVERITIES[index];
    if (severity.name !== expectedName || severity.value !== index ||
        severity.first_alert_id !== index * alertsPerSeverity) {
      throw new Error(`invalid ${expectedName} severity boundary`);
    }
  });

  const {
    word_bits: wordBits,
    latch_bit: latchBit,
    alert_shift: alertShift,
    critical_alert_slots: criticalAlertSlots,
  } = errorFlags;
  if (wordBits !== 32 || latchBit !== 0 || alertShift !== 1 ||
      criticalAlertSlots !== alertsPerSeverity) {
    throw new Error("invalid RobotState.error_flags layout");
  }
  if (alertShift + criticalAlertSlots > wordBits) {
    throw new Error("critical alert slots exceed the uint32 error_flags word");
  }

  if (!Array.isArray(catalog.alerts) || catalog.alerts.length !== alertCount) {
    throw new Error(`alert catalog must explicitly define all ${alertCount} slots`);
  }

  const enumNames = new Set();
  const identities = new Set();
  catalog.alerts.forEach((alert, index) => {
    if (alert.alert_id !== index) {
      throw new Error(`alert slot ${index} is missing or out of order`);
    }

    const expectedSeverity = EXPECTED_SEVERITIES[
      Math.floor(alert.alert_id / alertsPerSeverity)
    ];
    if (alert.severity !== expectedSeverity) {
      throw new Error(`alert ${alert.alert_id} must have severity ${expectedSeverity}`);
    }
    if (!/^ALERT_[A-Z][A-Z0-9_]*$/.test(alert.enum_name)) {
      throw new Error(`invalid alert enum name: ${alert.enum_name}`);
    }
    if (!/^[a-z][a-z0-9_]*$/.test(alert.identity)) {
      throw new Error(`invalid alert identity: ${alert.identity}`);
    }
    if (/^unknown_(alert|bit)_\d+$/.test(alert.identity)) {
      throw new Error(`reserved alert identity: ${alert.identity}`);
    }
    if (typeof alert.reserved !== "boolean") {
      throw new Error(`alert ${alert.alert_id} must declare reserved explicitly`);
    }
    if (alert.reserved && alert.identity !== `reserved_${expectedSeverity}_${index}`) {
      throw new Error(`reserved alert ${index} must use its canonical identity`);
    }
    if (!alert.reserved && alert.identity.startsWith("reserved_")) {
      throw new Error(`non-reserved alert ${index} uses a reserved identity`);
    }
    if (!alert.operator_copy || typeof alert.operator_copy !== "string") {
      throw new Error(`missing operator copy for ${alert.identity}`);
    }
    if (enumNames.has(alert.enum_name) || identities.has(alert.identity)) {
      throw new Error(`duplicate alert catalog entry: ${alert.identity}`);
    }
    enumNames.add(alert.enum_name);
    identities.add(alert.identity);
  });

  return {
    alertCount,
    alertsPerSeverity,
    severities,
    wordBits,
    latchBit,
    alertShift,
    criticalAlertSlots,
  };
}
