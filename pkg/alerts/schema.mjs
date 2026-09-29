/** Validation for the canonical Asimov wire alert catalog. */


const EXPECTED_ALERTS_PER_SEVERITY = 16;
const ERROR_FLAGS_WORD_BITS = 32;
const EXPECTED_SEVERITIES = [
  { name: "critical", value: 0, firstAlertId: 0 },
  { name: "warning", value: 1, firstAlertId: 16 },
  { name: "info", value: 2, firstAlertId: 32 },
];
const RESERVED_GENERATED_C_NAMES = new Set([
  "ALERT_CATALOG_DATA",
  "ALERT_COUNT",
  "ALERT_SEVERITY_CRITICAL",
  "ALERT_SEVERITY_WARNING",
  "ALERT_SEVERITY_INFO",
]);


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
  const enumNames = new Set();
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
      if (RESERVED_GENERATED_C_NAMES.has(alert.enum_name)) {
        throw new Error(`alert enum name collides with generated C API: ${alert.enum_name}`);
      }
      const reservedPrefix = `ALERT_RESERVED_${expectedSeverity.name.toUpperCase()}_`;
      if (alert.enum_name.startsWith("ALERT_RESERVED_") &&
          alert.enum_name !== `${reservedPrefix}${expectedAlertId}`) {
        throw new Error(`reserved alert ${expectedAlertId} must use its canonical enum name`);
      }
      if (!alert.description || typeof alert.description !== "string") {
        throw new Error(`missing description for ${alert.enum_name}`);
      }
      if (/[\u0000-\u001f\u007f]/.test(alert.description)) {
        throw new Error(`control character in description for ${alert.enum_name}`);
      }
      const cCommentDelimiter = ["/*", "*/"].find((delimiter) =>
        alert.description.includes(delimiter),
      );
      if (cCommentDelimiter !== undefined) {
        throw new Error(
          `C comment delimiter ${cCommentDelimiter} in description for ${alert.enum_name}`,
        );
      }
      if (enumNames.has(alert.enum_name)) {
        throw new Error(`duplicate alert catalog entry: ${alert.enum_name}`);
      }

      enumNames.add(alert.enum_name);
      alerts.push({
        ...alert,
        severity: expectedSeverity.name,
        severity_value: expectedSeverity.value,
      });
    });
  });

  const criticalAlerts = alerts.filter(({ severity }) => severity === "critical");
  if (firstAlertBit + criticalAlerts.length > ERROR_FLAGS_WORD_BITS) {
    throw new Error("critical alert slots exceed the uint32 error_flags word");
  }
  return {
    alerts,
    alertCount: alerts.length,
    alertsPerSeverity: EXPECTED_ALERTS_PER_SEVERITY,
    criticalAlerts,
    criticalAlertCount: criticalAlerts.length,
    severities,
    wordBits: ERROR_FLAGS_WORD_BITS,
    latchBit,
    firstAlertBit,
  };
}
