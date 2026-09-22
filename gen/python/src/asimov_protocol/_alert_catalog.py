# Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.

from enum import IntEnum


class AlertId(IntEnum):
    """Stable IDs carried by ``Alert.id``."""

    MOTOR_COMM_LOSS = 0
    MOTOR_OVERCURRENT = 1
    MOTOR_OVERTEMP = 2
    IMU_FAILURE = 3
    WATCHDOG_TIMEOUT = 4
    MOTOR_ENCODER_ERROR = 5
    RESERVED_CRITICAL_6 = 6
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
        "enum_name": "ALERT_MOTOR_COMM_LOSS",
        "identity": "motor_comm_loss",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "Motor communication was lost.",
        "reserved": False,
    },
    {
        "alert_id": 1,
        "enum_name": "ALERT_MOTOR_OVERCURRENT",
        "identity": "motor_overcurrent",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A motor drew too much current.",
        "reserved": False,
    },
    {
        "alert_id": 2,
        "enum_name": "ALERT_MOTOR_OVERTEMP",
        "identity": "motor_overtemp",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A motor became too hot.",
        "reserved": False,
    },
    {
        "alert_id": 3,
        "enum_name": "ALERT_IMU_FAILURE",
        "identity": "imu_failure",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "The IMU stopped reporting correctly.",
        "reserved": False,
    },
    {
        "alert_id": 4,
        "enum_name": "ALERT_WATCHDOG_TIMEOUT",
        "identity": "watchdog_timeout",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A firmware thread stopped responding.",
        "reserved": False,
    },
    {
        "alert_id": 5,
        "enum_name": "ALERT_MOTOR_ENCODER_ERROR",
        "identity": "motor_encoder_error",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A motor encoder reported an error.",
        "reserved": False,
    },
    {
        "alert_id": 6,
        "enum_name": "ALERT_RESERVED_CRITICAL_6",
        "identity": "reserved_critical_6",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "Reserved critical alert slot 6.",
        "reserved": True,
    },
    {
        "alert_id": 7,
        "enum_name": "ALERT_FALL_DETECTED",
        "identity": "fall_detected",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A fall was detected.",
        "reserved": False,
    },
    {
        "alert_id": 8,
        "enum_name": "ALERT_POLICY_SPAZ",
        "identity": "policy_spaz",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "The motion policy became unstable.",
        "reserved": False,
    },
    {
        "alert_id": 9,
        "enum_name": "ALERT_TUMBLE_DETECTED",
        "identity": "tumble_detected",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A tumble was detected.",
        "reserved": False,
    },
    {
        "alert_id": 10,
        "enum_name": "ALERT_MOTOR_PARTIAL_LOSS",
        "identity": "motor_partial_loss",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "Some motors stopped responding.",
        "reserved": False,
    },
    {
        "alert_id": 11,
        "enum_name": "ALERT_JOINT_OUT_OF_RANGE",
        "identity": "joint_out_of_range",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "A joint moved outside its configured limit.",
        "reserved": False,
    },
    {
        "alert_id": 12,
        "enum_name": "ALERT_BMS_COMM_LOSS",
        "identity": "bms_comm_loss",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "Battery management communication was lost.",
        "reserved": False,
    },
    {
        "alert_id": 13,
        "enum_name": "ALERT_BMS_PROTECTION",
        "identity": "bms_protection",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "The battery management system reported a protection condition.",
        "reserved": False,
    },
    {
        "alert_id": 14,
        "enum_name": "ALERT_INFERENCE_FAILURE",
        "identity": "inference_failure",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "The motion policy stopped producing valid results.",
        "reserved": False,
    },
    {
        "alert_id": 15,
        "enum_name": "ALERT_RESERVED_CRITICAL_15",
        "identity": "reserved_critical_15",
        "severity": "critical",
        "severity_value": 0,
        "operator_copy": "Reserved critical alert slot 15.",
        "reserved": True,
    },
    {
        "alert_id": 16,
        "enum_name": "ALERT_MOTOR_DRV_FAULT",
        "identity": "motor_drv_fault",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "A motor driver reported a fault.",
        "reserved": False,
    },
    {
        "alert_id": 17,
        "enum_name": "ALERT_MOTOR_TEMP_HIGH",
        "identity": "motor_temp_high",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "A motor temperature is high.",
        "reserved": False,
    },
    {
        "alert_id": 18,
        "enum_name": "ALERT_IMU_DEGRADED",
        "identity": "imu_degraded",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "IMU accuracy is degraded.",
        "reserved": False,
    },
    {
        "alert_id": 19,
        "enum_name": "ALERT_CAN_ERRORS",
        "identity": "can_errors",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "The CAN bus is reporting errors.",
        "reserved": False,
    },
    {
        "alert_id": 20,
        "enum_name": "ALERT_POLICY_LATE",
        "identity": "policy_late",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "The motion policy loop is running late.",
        "reserved": False,
    },
    {
        "alert_id": 21,
        "enum_name": "ALERT_CAN_TIMEOUT",
        "identity": "can_timeout",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "A CAN response timed out.",
        "reserved": False,
    },
    {
        "alert_id": 22,
        "enum_name": "ALERT_CAN_BUS_OFF",
        "identity": "can_bus_off",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "The CAN bus entered bus-off state.",
        "reserved": False,
    },
    {
        "alert_id": 23,
        "enum_name": "ALERT_CAN_TX_FAILURE",
        "identity": "can_tx_failure",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "A CAN transmission failed.",
        "reserved": False,
    },
    {
        "alert_id": 24,
        "enum_name": "ALERT_MOTOR_UNDERVOLTAGE",
        "identity": "motor_undervoltage",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "A motor supply voltage is too low.",
        "reserved": False,
    },
    {
        "alert_id": 25,
        "enum_name": "ALERT_MOTOR_BRAKE_OVERVOLT",
        "identity": "motor_brake_overvolt",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "A motor brake voltage is too high.",
        "reserved": False,
    },
    {
        "alert_id": 26,
        "enum_name": "ALERT_CAN_UTILIZATION_HIGH",
        "identity": "can_utilization_high",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "CAN bus utilization is high.",
        "reserved": False,
    },
    {
        "alert_id": 27,
        "enum_name": "ALERT_BMS_LOW_SOC",
        "identity": "bms_low_soc",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "Battery state of charge is low.",
        "reserved": False,
    },
    {
        "alert_id": 28,
        "enum_name": "ALERT_INVALID_GAINS",
        "identity": "invalid_gains",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "Motor gains exceeded the physical range and were clamped.",
        "reserved": False,
    },
    {
        "alert_id": 29,
        "enum_name": "ALERT_RESERVED_WARNING_29",
        "identity": "reserved_warning_29",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "Reserved warning alert slot 29.",
        "reserved": True,
    },
    {
        "alert_id": 30,
        "enum_name": "ALERT_RESERVED_WARNING_30",
        "identity": "reserved_warning_30",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "Reserved warning alert slot 30.",
        "reserved": True,
    },
    {
        "alert_id": 31,
        "enum_name": "ALERT_RESERVED_WARNING_31",
        "identity": "reserved_warning_31",
        "severity": "warning",
        "severity_value": 1,
        "operator_copy": "Reserved warning alert slot 31.",
        "reserved": True,
    },
    {
        "alert_id": 32,
        "enum_name": "ALERT_MODE_CHANGE",
        "identity": "mode_change",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "The control mode changed.",
        "reserved": False,
    },
    {
        "alert_id": 33,
        "enum_name": "ALERT_RESERVED_INFO_33",
        "identity": "reserved_info_33",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 33.",
        "reserved": True,
    },
    {
        "alert_id": 34,
        "enum_name": "ALERT_IMU_STALE",
        "identity": "imu_stale",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "IMU data is stale.",
        "reserved": False,
    },
    {
        "alert_id": 35,
        "enum_name": "ALERT_IMU_CALIBRATION_LOW",
        "identity": "imu_calibration_low",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "IMU calibration quality is low.",
        "reserved": False,
    },
    {
        "alert_id": 36,
        "enum_name": "ALERT_POLICY_INFERENCE_TIMEOUT",
        "identity": "policy_inference_timeout",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Motion policy inference exceeded its timeout.",
        "reserved": False,
    },
    {
        "alert_id": 37,
        "enum_name": "ALERT_POLICY_DEADLINE_MISS",
        "identity": "policy_deadline_miss",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "The motion policy missed a deadline.",
        "reserved": False,
    },
    {
        "alert_id": 38,
        "enum_name": "ALERT_MOTOR_MISSING",
        "identity": "motor_missing",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "A motor was missing during discovery.",
        "reserved": False,
    },
    {
        "alert_id": 39,
        "enum_name": "ALERT_INFERENCE_JITTER",
        "identity": "inference_jitter",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Motion policy inference timing is unstable.",
        "reserved": False,
    },
    {
        "alert_id": 40,
        "enum_name": "ALERT_IMU_RATE_DROP",
        "identity": "imu_rate_drop",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "The IMU update rate dropped below the expected rate.",
        "reserved": False,
    },
    {
        "alert_id": 41,
        "enum_name": "ALERT_BMS_CELL_TEMP_HIGH",
        "identity": "bms_cell_temp_high",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "A battery cell temperature is high.",
        "reserved": False,
    },
    {
        "alert_id": 42,
        "enum_name": "ALERT_RESERVED_INFO_42",
        "identity": "reserved_info_42",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 42.",
        "reserved": True,
    },
    {
        "alert_id": 43,
        "enum_name": "ALERT_RESERVED_INFO_43",
        "identity": "reserved_info_43",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 43.",
        "reserved": True,
    },
    {
        "alert_id": 44,
        "enum_name": "ALERT_RESERVED_INFO_44",
        "identity": "reserved_info_44",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 44.",
        "reserved": True,
    },
    {
        "alert_id": 45,
        "enum_name": "ALERT_RESERVED_INFO_45",
        "identity": "reserved_info_45",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 45.",
        "reserved": True,
    },
    {
        "alert_id": 46,
        "enum_name": "ALERT_RESERVED_INFO_46",
        "identity": "reserved_info_46",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 46.",
        "reserved": True,
    },
    {
        "alert_id": 47,
        "enum_name": "ALERT_RESERVED_INFO_47",
        "identity": "reserved_info_47",
        "severity": "info",
        "severity_value": 2,
        "operator_copy": "Reserved info alert slot 47.",
        "reserved": True,
    },
)
