// Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.

export const AlertSeverity = {
  Critical: 0,
  Warning: 1,
  Info: 2,
} as const;
export type AlertSeverityValue = typeof AlertSeverity[keyof typeof AlertSeverity];

export const AlertId = {
  MOTOR_COMM_LOSS: 0,
  MOTOR_OVERCURRENT: 1,
  MOTOR_OVERTEMP: 2,
  IMU_FAILURE: 3,
  WATCHDOG_TIMEOUT: 4,
  MOTOR_ENCODER_ERROR: 5,
  MOTOR_REPORTED_FAULT: 6,
  FALL_DETECTED: 7,
  POLICY_SPAZ: 8,
  TUMBLE_DETECTED: 9,
  MOTOR_PARTIAL_LOSS: 10,
  JOINT_OUT_OF_RANGE: 11,
  BMS_COMM_LOSS: 12,
  BMS_PROTECTION: 13,
  INFERENCE_FAILURE: 14,
  RESERVED_CRITICAL_15: 15,
  MOTOR_DRV_FAULT: 16,
  MOTOR_TEMP_HIGH: 17,
  IMU_DEGRADED: 18,
  CAN_ERRORS: 19,
  POLICY_LATE: 20,
  CAN_TIMEOUT: 21,
  CAN_BUS_OFF: 22,
  CAN_TX_FAILURE: 23,
  MOTOR_UNDERVOLTAGE: 24,
  MOTOR_BRAKE_OVERVOLT: 25,
  CAN_UTILIZATION_HIGH: 26,
  BMS_LOW_SOC: 27,
  INVALID_GAINS: 28,
  RESERVED_WARNING_29: 29,
  RESERVED_WARNING_30: 30,
  RESERVED_WARNING_31: 31,
  MODE_CHANGE: 32,
  RESERVED_INFO_33: 33,
  IMU_STALE: 34,
  IMU_CALIBRATION_LOW: 35,
  POLICY_INFERENCE_TIMEOUT: 36,
  POLICY_DEADLINE_MISS: 37,
  MOTOR_MISSING: 38,
  INFERENCE_JITTER: 39,
  IMU_RATE_DROP: 40,
  BMS_CELL_TEMP_HIGH: 41,
  RESERVED_INFO_42: 42,
  RESERVED_INFO_43: 43,
  RESERVED_INFO_44: 44,
  RESERVED_INFO_45: 45,
  RESERVED_INFO_46: 46,
  RESERVED_INFO_47: 47,
} as const;
export type AlertIdValue = typeof AlertId[keyof typeof AlertId];

export const ALERT_COUNT = 48;
export const ALERTS_PER_SEVERITY = 16;
export const ERROR_FLAGS_WORD_BITS = 32;
export const ERROR_FLAGS_FIRST_ALERT_BIT = 1;
export const FAULT_DAMP_LATCHED_FLAG = 1;

export const ALERT_CATALOG_DATA = [
  {
    alertId: 0,
    severityValue: 0,
    description: "Motor communication was lost.",
  },
  {
    alertId: 1,
    severityValue: 0,
    description: "A motor drew too much current.",
  },
  {
    alertId: 2,
    severityValue: 0,
    description: "A motor became too hot.",
  },
  {
    alertId: 3,
    severityValue: 0,
    description: "The IMU stopped reporting correctly.",
  },
  {
    alertId: 4,
    severityValue: 0,
    description: "A firmware thread stopped responding.",
  },
  {
    alertId: 5,
    severityValue: 0,
    description: "A motor encoder reported an error.",
  },
  {
    alertId: 6,
    severityValue: 0,
    description: "A motor reported a fault or disabled itself. Metadata value is the raw motor status bits.",
  },
  {
    alertId: 7,
    severityValue: 0,
    description: "A fall was detected.",
  },
  {
    alertId: 8,
    severityValue: 0,
    description: "The motion policy became unstable.",
  },
  {
    alertId: 9,
    severityValue: 0,
    description: "A tumble was detected.",
  },
  {
    alertId: 10,
    severityValue: 0,
    description: "Some motors stopped responding.",
  },
  {
    alertId: 11,
    severityValue: 0,
    description: "A joint moved outside its configured limit.",
  },
  {
    alertId: 12,
    severityValue: 0,
    description: "Battery management communication was lost.",
  },
  {
    alertId: 13,
    severityValue: 0,
    description: "The battery management system reported a protection condition.",
  },
  {
    alertId: 14,
    severityValue: 0,
    description: "The motion policy stopped producing valid results.",
  },
  {
    alertId: 15,
    severityValue: 0,
    description: "Reserved critical alert slot 15.",
  },
  {
    alertId: 16,
    severityValue: 1,
    description: "A motor driver reported a fault.",
  },
  {
    alertId: 17,
    severityValue: 1,
    description: "A motor temperature is high.",
  },
  {
    alertId: 18,
    severityValue: 1,
    description: "IMU accuracy is degraded.",
  },
  {
    alertId: 19,
    severityValue: 1,
    description: "The CAN bus is reporting errors.",
  },
  {
    alertId: 20,
    severityValue: 1,
    description: "The motion policy loop is running late.",
  },
  {
    alertId: 21,
    severityValue: 1,
    description: "A CAN response timed out.",
  },
  {
    alertId: 22,
    severityValue: 1,
    description: "The CAN bus entered bus-off state.",
  },
  {
    alertId: 23,
    severityValue: 1,
    description: "A CAN transmission failed.",
  },
  {
    alertId: 24,
    severityValue: 1,
    description: "A motor supply voltage is too low.",
  },
  {
    alertId: 25,
    severityValue: 1,
    description: "A motor brake voltage is too high.",
  },
  {
    alertId: 26,
    severityValue: 1,
    description: "CAN bus utilization is high.",
  },
  {
    alertId: 27,
    severityValue: 1,
    description: "Battery state of charge is low.",
  },
  {
    alertId: 28,
    severityValue: 1,
    description: "Motor gains exceeded the physical range and were clamped.",
  },
  {
    alertId: 29,
    severityValue: 1,
    description: "Reserved warning alert slot 29.",
  },
  {
    alertId: 30,
    severityValue: 1,
    description: "Reserved warning alert slot 30.",
  },
  {
    alertId: 31,
    severityValue: 1,
    description: "Reserved warning alert slot 31.",
  },
  {
    alertId: 32,
    severityValue: 2,
    description: "The control mode changed.",
  },
  {
    alertId: 33,
    severityValue: 2,
    description: "Reserved info alert slot 33.",
  },
  {
    alertId: 34,
    severityValue: 2,
    description: "IMU data is stale.",
  },
  {
    alertId: 35,
    severityValue: 2,
    description: "IMU calibration quality is low.",
  },
  {
    alertId: 36,
    severityValue: 2,
    description: "Motion policy inference exceeded its timeout.",
  },
  {
    alertId: 37,
    severityValue: 2,
    description: "The motion policy missed a deadline.",
  },
  {
    alertId: 38,
    severityValue: 2,
    description: "A motor was missing during discovery.",
  },
  {
    alertId: 39,
    severityValue: 2,
    description: "Motion policy inference timing is unstable.",
  },
  {
    alertId: 40,
    severityValue: 2,
    description: "The IMU update rate dropped below the expected rate.",
  },
  {
    alertId: 41,
    severityValue: 2,
    description: "A battery cell temperature is high.",
  },
  {
    alertId: 42,
    severityValue: 2,
    description: "Reserved info alert slot 42.",
  },
  {
    alertId: 43,
    severityValue: 2,
    description: "Reserved info alert slot 43.",
  },
  {
    alertId: 44,
    severityValue: 2,
    description: "Reserved info alert slot 44.",
  },
  {
    alertId: 45,
    severityValue: 2,
    description: "Reserved info alert slot 45.",
  },
  {
    alertId: 46,
    severityValue: 2,
    description: "Reserved info alert slot 46.",
  },
  {
    alertId: 47,
    severityValue: 2,
    description: "Reserved info alert slot 47.",
  },
] as const;
