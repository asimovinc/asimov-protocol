/** Validation for the canonical Asimov wire alert catalog. */


const EXPECTED_ALERTS_PER_SEVERITY = 16;
const ERROR_FLAGS_WORD_BITS = 32;
const EXPECTED_SEVERITIES = [
  { name: "critical", value: 0, firstAlertId: 0 },
  { name: "warning", value: 1, firstAlertId: 16 },
  { name: "info", value: 2, firstAlertId: 32 },
];


export function validateAlertCatalog(catalog) {
  if (catalog.catalog_version !== 1) {
    throw new Error("alert catalog catalog_version must be 1");
  }

  const alertSections = catalog.alerts;
  const sectionNames = alertSections && !Array.isArray(alertSections)
    ? Object.keys(alertSections)
    : [];
  if (sectionNames.length !== EXPECTED_SEVERITIES.length ||
      EXPECTED_SEVERITIES.some(({ name }) => !sectionNames.includes(name))) {
    throw new Error("alert catalog must define critical, warning, and info sections");
  }

  const errorFlagsLayout = catalog.error_flags_layout;
  const latchBit = errorFlagsLayout?.latch_bit;
  const firstAlertBit = errorFlagsLayout?.first_alert_bit;
  if (latchBit !== 0 || firstAlertBit !== 1) {
    throw new Error("invalid RobotState.error_flags layout");
  }
  if (firstAlertBit + EXPECTED_ALERTS_PER_SEVERITY > ERROR_FLAGS_WORD_BITS) {
    throw new Error("critical alert slots exceed the uint32 error_flags word");
  }

  const enumNames = new Set();
  const identities = new Set();
  const alerts = [];
  const severities = [];

  EXPECTED_SEVERITIES.forEach((expectedSeverity) => {
    const section = alertSections[expectedSeverity.name];
    if (section.value !== expectedSeverity.value ||
        section.first_alert_id !== expectedSeverity.firstAlertId) {
      throw new Error(`invalid ${expectedSeverity.name} severity boundary`);
    }
    if (!Array.isArray(section.alerts) ||
        section.alerts.length !== EXPECTED_ALERTS_PER_SEVERITY) {
      throw new Error(
        `${expectedSeverity.name} must explicitly define ` +
        `${EXPECTED_ALERTS_PER_SEVERITY} alert slots`,
      );
    }

    severities.push({
      name: expectedSeverity.name,
      value: expectedSeverity.value,
      first_alert_id: expectedSeverity.firstAlertId,
    });

    section.alerts.forEach((alert, slotIndex) => {
      const expectedAlertId = expectedSeverity.firstAlertId + slotIndex;
      if (alert.alert_id !== expectedAlertId) {
        throw new Error(`alert slot ${expectedAlertId} is missing or out of order`);
      }
      if (Object.hasOwn(alert, "severity")) {
        throw new Error(
          `alert ${alert.alert_id} severity belongs to its ` +
          `${expectedSeverity.name} section`,
        );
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
      if (alert.reserved &&
          alert.identity !== `reserved_${expectedSeverity.name}_${expectedAlertId}`) {
        throw new Error(`reserved alert ${expectedAlertId} must use its canonical identity`);
      }
      if (!alert.reserved && alert.identity.startsWith("reserved_")) {
        throw new Error(`non-reserved alert ${expectedAlertId} uses a reserved identity`);
      }
      if (!alert.operator_copy || typeof alert.operator_copy !== "string") {
        throw new Error(`missing operator copy for ${alert.identity}`);
      }
      if (enumNames.has(alert.enum_name) || identities.has(alert.identity)) {
        throw new Error(`duplicate alert catalog entry: ${alert.identity}`);
      }

      enumNames.add(alert.enum_name);
      identities.add(alert.identity);
      alerts.push({
        ...alert,
        severity: expectedSeverity.name,
        severity_value: expectedSeverity.value,
      });
    });
  });

  return {
    alerts,
    alertCount: alerts.length,
    alertsPerSeverity: EXPECTED_ALERTS_PER_SEVERITY,
    severities,
    wordBits: ERROR_FLAGS_WORD_BITS,
    latchBit,
    firstAlertBit,
  };
}
