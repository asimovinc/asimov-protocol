/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */
#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include "proto/gen/c/asimov_diagnostics.pb.h"

typedef enum {
    ALERT_SEVERITY_CRITICAL = 0,
    ALERT_SEVERITY_WARNING = 1,
    ALERT_SEVERITY_INFO = 2
} AlertSeverity_E;

#define ALERTS_PER_SEVERITY 16

typedef enum {
    ALERT_MOTOR_COMM_LOSS = 0,  /**< Motor communication was lost. */
    ALERT_MOTOR_OVERCURRENT = 1,  /**< A motor drew too much current. */
    ALERT_MOTOR_OVERTEMP = 2,  /**< A motor became too hot. */
    ALERT_IMU_FAILURE = 3,  /**< The IMU stopped reporting correctly. */
    ALERT_WATCHDOG_TIMEOUT = 4,  /**< A firmware thread stopped responding. */
    ALERT_MOTOR_ENCODER_ERROR = 5,  /**< A motor encoder reported an error. */
    ALERT_RESERVED_CRITICAL_6 = 6,  /**< Reserved critical alert slot 6. */
    ALERT_FALL_DETECTED = 7,  /**< A fall was detected. */
    ALERT_POLICY_SPAZ = 8,  /**< The motion policy became unstable. */
    ALERT_TUMBLE_DETECTED = 9,  /**< A tumble was detected. */
    ALERT_MOTOR_PARTIAL_LOSS = 10,  /**< Some motors stopped responding. */
    ALERT_JOINT_OUT_OF_RANGE = 11,  /**< A joint moved outside its configured limit. */
    ALERT_BMS_COMM_LOSS = 12,  /**< Battery management communication was lost. */
    ALERT_BMS_PROTECTION = 13,  /**< The battery management system reported a protection condition. */
    ALERT_INFERENCE_FAILURE = 14,  /**< The motion policy stopped producing valid results. */
    ALERT_RESERVED_CRITICAL_15 = 15,  /**< Reserved critical alert slot 15. */
    ALERT_MOTOR_DRV_FAULT = 16,  /**< A motor driver reported a fault. */
    ALERT_MOTOR_TEMP_HIGH = 17,  /**< A motor temperature is high. */
    ALERT_IMU_DEGRADED = 18,  /**< IMU accuracy is degraded. */
    ALERT_CAN_ERRORS = 19,  /**< The CAN bus is reporting errors. */
    ALERT_POLICY_LATE = 20,  /**< The motion policy loop is running late. */
    ALERT_CAN_TIMEOUT = 21,  /**< A CAN response timed out. */
    ALERT_CAN_BUS_OFF = 22,  /**< The CAN bus entered bus-off state. */
    ALERT_CAN_TX_FAILURE = 23,  /**< A CAN transmission failed. */
    ALERT_MOTOR_UNDERVOLTAGE = 24,  /**< A motor supply voltage is too low. */
    ALERT_MOTOR_BRAKE_OVERVOLT = 25,  /**< A motor brake voltage is too high. */
    ALERT_CAN_UTILIZATION_HIGH = 26,  /**< CAN bus utilization is high. */
    ALERT_BMS_LOW_SOC = 27,  /**< Battery state of charge is low. */
    ALERT_INVALID_GAINS = 28,  /**< Motor gains exceeded the physical range and were clamped. */
    ALERT_RESERVED_WARNING_29 = 29,  /**< Reserved warning alert slot 29. */
    ALERT_RESERVED_WARNING_30 = 30,  /**< Reserved warning alert slot 30. */
    ALERT_RESERVED_WARNING_31 = 31,  /**< Reserved warning alert slot 31. */
    ALERT_MODE_CHANGE = 32,  /**< The control mode changed. */
    ALERT_RESERVED_INFO_33 = 33,  /**< Reserved info alert slot 33. */
    ALERT_IMU_STALE = 34,  /**< IMU data is stale. */
    ALERT_IMU_CALIBRATION_LOW = 35,  /**< IMU calibration quality is low. */
    ALERT_POLICY_INFERENCE_TIMEOUT = 36,  /**< Motion policy inference exceeded its timeout. */
    ALERT_POLICY_DEADLINE_MISS = 37,  /**< The motion policy missed a deadline. */
    ALERT_MOTOR_MISSING = 38,  /**< A motor was missing during discovery. */
    ALERT_INFERENCE_JITTER = 39,  /**< Motion policy inference timing is unstable. */
    ALERT_IMU_RATE_DROP = 40,  /**< The IMU update rate dropped below the expected rate. */
    ALERT_BMS_CELL_TEMP_HIGH = 41,  /**< A battery cell temperature is high. */
    ALERT_RESERVED_INFO_42 = 42,  /**< Reserved info alert slot 42. */
    ALERT_RESERVED_INFO_43 = 43,  /**< Reserved info alert slot 43. */
    ALERT_RESERVED_INFO_44 = 44,  /**< Reserved info alert slot 44. */
    ALERT_RESERVED_INFO_45 = 45,  /**< Reserved info alert slot 45. */
    ALERT_RESERVED_INFO_46 = 46,  /**< Reserved info alert slot 46. */
    ALERT_RESERVED_INFO_47 = 47,  /**< Reserved info alert slot 47. */
    ALERT_COUNT = 48
} AlertId_E;

#define ALERT_DESCRIPTION_MAX_LENGTH 96
#define ERROR_FLAGS_WORD_BITS 32
#define ERROR_FLAGS_FIRST_ALERT_BIT 1
#define FAULT_DAMP_LATCHED_FLAG UINT32_C(1)

typedef struct {
    asimov_io_Alert alert;
    char description[ALERT_DESCRIPTION_MAX_LENGTH];
} ResolvedAlert_S;

typedef struct {
    uint8_t bit;
    uint32_t flag;
    bool has_alert_id;
    AlertId_E alert_id;
    const char* description;
} SafetyFault_S;

typedef struct {
    uint32_t value;
    bool latched;
    SafetyFault_S faults[ERROR_FLAGS_WORD_BITS - 1];
    size_t faults_count;
} ErrorFlagsReport_S;

ResolvedAlert_S resolve_alert(asimov_io_Alert alert);
ErrorFlagsReport_S resolve_error_flags(uint32_t value);

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H */
