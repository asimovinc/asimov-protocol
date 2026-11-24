# Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.

from enum import IntEnum


class AlertSeverity(IntEnum):
    """Wire values carried by ``Alert.severity``."""

    CRITICAL = 0
    WARNING = 1
    INFO = 2


class AlertId(IntEnum):
    """Stable IDs carried by ``Alert.id``."""

    MOTOR_COMM_LOSS = 0
    MOTOR_OVERCURRENT = 1
    MOTOR_OVERTEMP = 2
    IMU_FAILURE = 3
    WATCHDOG_TIMEOUT = 4
    MOTOR_ENCODER_ERROR = 5
    MOTOR_REPORTED_FAULT = 6
    FALL_DETECTED = 7
    POLICY_SPAZ = 8
    TUMBLE_DETECTED = 9
    MOTOR_PARTIAL_LOSS = 10
    JOINT_OUT_OF_RANGE = 11
    BMS_COMM_LOSS = 12
    BMS_PROTECTION = 13
    INFERENCE_FAILURE = 14
    RESERVED_CRITICAL_15 = 15
    MOTOR_DRV_FAULT = 16
    MOTOR_TEMP_HIGH = 17
    IMU_DEGRADED = 18
    CAN_ERRORS = 19
    POLICY_LATE = 20
    CAN_TIMEOUT = 21
    CAN_BUS_OFF = 22
    CAN_TX_FAILURE = 23
    MOTOR_UNDERVOLTAGE = 24
    MOTOR_BRAKE_OVERVOLT = 25
    CAN_UTILIZATION_HIGH = 26
    BMS_LOW_SOC = 27
    INVALID_GAINS = 28
    RESERVED_WARNING_29 = 29
    RESERVED_WARNING_30 = 30
    RESERVED_WARNING_31 = 31
    MODE_CHANGE = 32
    RESERVED_INFO_33 = 33
    IMU_STALE = 34
    IMU_CALIBRATION_LOW = 35
    POLICY_INFERENCE_TIMEOUT = 36
    POLICY_DEADLINE_MISS = 37
    MOTOR_MISSING = 38
    INFERENCE_JITTER = 39
    IMU_RATE_DROP = 40
    BMS_CELL_TEMP_HIGH = 41
    RESERVED_INFO_42 = 42
    RESERVED_INFO_43 = 43
    RESERVED_INFO_44 = 44
    RESERVED_INFO_45 = 45
    RESERVED_INFO_46 = 46
    RESERVED_INFO_47 = 47


ALERT_COUNT = 48
ALERTS_PER_SEVERITY = 16
ERROR_FLAGS_WORD_BITS = 32
ERROR_FLAGS_FIRST_ALERT_BIT = 1
FAULT_DAMP_LATCHED_FLAG = 1

ALERT_CATALOG_DATA = (
    {
        "alert_id": 0,
        "severity_value": 0,
        "description": "Motor communication was lost.",
    },
    {
        "alert_id": 1,
        "severity_value": 0,
        "description": "A motor drew too much current.",
    },
    {
        "alert_id": 2,
        "severity_value": 0,
        "description": "A motor became too hot.",
    },
    {
        "alert_id": 3,
        "severity_value": 0,
        "description": "The IMU stopped reporting correctly.",
    },
    {
        "alert_id": 4,
        "severity_value": 0,
        "description": "A firmware thread stopped responding.",
    },
    {
        "alert_id": 5,
        "severity_value": 0,
        "description": "A motor encoder reported an error.",
    },
    {
        "alert_id": 6,
        "severity_value": 0,
        "description": "A motor reported a fault or disabled itself. Metadata value is the raw motor status bits.",
    },
    {
        "alert_id": 7,
        "severity_value": 0,
        "description": "A fall was detected.",
    },
    {
        "alert_id": 8,
        "severity_value": 0,
        "description": "The motion policy became unstable.",
    },
    {
        "alert_id": 9,
        "severity_value": 0,
        "description": "A tumble was detected.",
    },
    {
        "alert_id": 10,
        "severity_value": 0,
        "description": "Some motors stopped responding.",
    },
    {
        "alert_id": 11,
        "severity_value": 0,
        "description": "A joint moved outside its configured limit.",
    },
    {
        "alert_id": 12,
        "severity_value": 0,
        "description": "Battery management communication was lost.",
    },
    {
        "alert_id": 13,
        "severity_value": 0,
        "description": "The battery management system reported a protection condition.",
    },
    {
        "alert_id": 14,
        "severity_value": 0,
        "description": "The motion policy stopped producing valid results.",
    },
    {
        "alert_id": 15,
        "severity_value": 0,
        "description": "Reserved critical alert slot 15.",
    },
    {
        "alert_id": 16,
        "severity_value": 1,
        "description": "A motor driver reported a fault.",
    },
    {
        "alert_id": 17,
        "severity_value": 1,
        "description": "A motor temperature is high.",
    },
    {
        "alert_id": 18,
        "severity_value": 1,
        "description": "IMU accuracy is degraded.",
    },
    {
        "alert_id": 19,
        "severity_value": 1,
        "description": "The CAN bus is reporting errors.",
    },
    {
        "alert_id": 20,
        "severity_value": 1,
        "description": "The motion policy loop is running late.",
    },
    {
        "alert_id": 21,
        "severity_value": 1,
        "description": "A CAN response timed out.",
    },
    {
        "alert_id": 22,
        "severity_value": 1,
        "description": "The CAN bus entered bus-off state.",
    },
    {
        "alert_id": 23,
        "severity_value": 1,
        "description": "A CAN transmission failed.",
    },
    {
        "alert_id": 24,
        "severity_value": 1,
        "description": "A motor supply voltage is too low.",
    },
    {
        "alert_id": 25,
        "severity_value": 1,
        "description": "A motor brake voltage is too high.",
    },
    {
        "alert_id": 26,
        "severity_value": 1,
        "description": "CAN bus utilization is high.",
    },
    {
        "alert_id": 27,
        "severity_value": 1,
        "description": "Battery state of charge is low.",
    },
    {
        "alert_id": 28,
        "severity_value": 1,
        "description": "Motor gains exceeded the physical range and were clamped.",
    },
    {
        "alert_id": 29,
        "severity_value": 1,
        "description": "Reserved warning alert slot 29.",
    },
    {
        "alert_id": 30,
        "severity_value": 1,
        "description": "Reserved warning alert slot 30.",
    },
    {
        "alert_id": 31,
        "severity_value": 1,
        "description": "Reserved warning alert slot 31.",
    },
    {
        "alert_id": 32,
        "severity_value": 2,
        "description": "The control mode changed.",
    },
    {
        "alert_id": 33,
        "severity_value": 2,
        "description": "Reserved info alert slot 33.",
    },
    {
        "alert_id": 34,
        "severity_value": 2,
        "description": "IMU data is stale.",
    },
    {
        "alert_id": 35,
        "severity_value": 2,
        "description": "IMU calibration quality is low.",
    },
    {
        "alert_id": 36,
        "severity_value": 2,
        "description": "Motion policy inference exceeded its timeout.",
    },
    {
        "alert_id": 37,
        "severity_value": 2,
        "description": "The motion policy missed a deadline.",
    },
    {
        "alert_id": 38,
        "severity_value": 2,
        "description": "A motor was missing during discovery.",
    },
    {
        "alert_id": 39,
        "severity_value": 2,
        "description": "Motion policy inference timing is unstable.",
    },
    {
        "alert_id": 40,
        "severity_value": 2,
        "description": "The IMU update rate dropped below the expected rate.",
    },
    {
        "alert_id": 41,
        "severity_value": 2,
        "description": "A battery cell temperature is high.",
    },
    {
        "alert_id": 42,
        "severity_value": 2,
        "description": "Reserved info alert slot 42.",
    },
    {
        "alert_id": 43,
        "severity_value": 2,
        "description": "Reserved info alert slot 43.",
    },
    {
        "alert_id": 44,
        "severity_value": 2,
        "description": "Reserved info alert slot 44.",
    },
    {
        "alert_id": 45,
        "severity_value": 2,
        "description": "Reserved info alert slot 45.",
    },
    {
        "alert_id": 46,
        "severity_value": 2,
        "description": "Reserved info alert slot 46.",
    },
    {
        "alert_id": 47,
        "severity_value": 2,
        "description": "Reserved info alert slot 47.",
    },
)
