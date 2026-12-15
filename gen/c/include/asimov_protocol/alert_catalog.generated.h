/* Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit. */
#ifndef ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H
#define ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H

/** How serious an alert is, most serious first. For display: it decides nothing on the robot. */
typedef enum {
    ALERT_SEVERITY_CRITICAL = 0,
    ALERT_SEVERITY_WARNING = 1,
    ALERT_SEVERITY_INFO = 2
} AlertSeverity_E;

/** What the bits of an alert's parts name. */
typedef enum {
    ALERT_PARTS_ROBOT = 0,  /**< The alert is about the whole robot. The parts field is 0. */
    ALERT_PARTS_MOTOR = 1,  /**< One bit per motor: bit n is motor n of the robot profile. */
    ALERT_PARTS_JOINT = 2,  /**< One bit per joint: bit n is joint n of the robot profile, in the order of its motors. */
    ALERT_PARTS_BUS = 3,  /**< One bit per CAN bus: bit n is CAN bus n of the robot profile. */
    ALERT_PARTS_THREAD = 4,  /**< One bit per firmware thread. */
    ALERT_PARTS_BATTERY_PROTECTION = 5  /**< One bit per protection the battery reports, in the battery's own order. */
} AlertPartKind_E;

/** The bit of each part of kind "thread" in an alert's parts. */
typedef enum {
    ALERT_THREAD_IMU = 0,  /**< imu */
    ALERT_THREAD_POLICY = 1,  /**< policy */
    ALERT_THREAD_NETRX = 2,  /**< netrx */
    ALERT_THREAD_NETTX = 3,  /**< nettx */
    ALERT_THREAD_WATCHDOG = 4,  /**< watchdog */
    ALERT_THREAD_POWER = 5,  /**< power */
    ALERT_THREAD_COUNT = 6
} AlertThreadPart_E;

/** The bit of each part of kind "battery_protection" in an alert's parts. */
typedef enum {
    ALERT_BATTERY_PROTECTION_CELL_OVERVOLTAGE = 0,  /**< cell overvoltage */
    ALERT_BATTERY_PROTECTION_CELL_UNDERVOLTAGE = 1,  /**< cell undervoltage */
    ALERT_BATTERY_PROTECTION_PACK_OVERVOLTAGE = 2,  /**< pack overvoltage */
    ALERT_BATTERY_PROTECTION_PACK_UNDERVOLTAGE = 3,  /**< pack undervoltage */
    ALERT_BATTERY_PROTECTION_TOO_HOT_TO_CHARGE = 4,  /**< too hot to charge */
    ALERT_BATTERY_PROTECTION_TOO_COLD_TO_CHARGE = 5,  /**< too cold to charge */
    ALERT_BATTERY_PROTECTION_TOO_HOT_TO_DISCHARGE = 6,  /**< too hot to discharge */
    ALERT_BATTERY_PROTECTION_TOO_COLD_TO_DISCHARGE = 7,  /**< too cold to discharge */
    ALERT_BATTERY_PROTECTION_CHARGE_OVERCURRENT = 8,  /**< charge overcurrent */
    ALERT_BATTERY_PROTECTION_DISCHARGE_OVERCURRENT = 9,  /**< discharge overcurrent */
    ALERT_BATTERY_PROTECTION_SHORT_CIRCUIT = 10,  /**< short circuit */
    ALERT_BATTERY_PROTECTION_FRONT_END_CHIP_ERROR = 11,  /**< front-end chip error */
    ALERT_BATTERY_PROTECTION_SWITCHED_OFF_BY_SOFTWARE = 12,  /**< switched off by software */
    ALERT_BATTERY_PROTECTION_COUNT = 13
} AlertBatteryProtectionPart_E;

/**
 * The alerts, by name. The value of ALERT_X is the row of that alert in
 * ALERT_CATALOG_DATA: the alerts are numbered from 0 in order of their codes.
 *
 * It is not the alert's code on the wire, and it changes when the catalog gets an
 * alert with a lower code. Never send it, store it or compare it with
 * AlertCondition.code: the code of ALERT_X is ALERT_CODE_X.
 */
typedef enum {
    ALERT_MOTORS_NO_FEEDBACK = 0,  /**< 1000: No motor gives feedback. */
    ALERT_MOTORS_LOST = 1,  /**< 1001: Motors the robot needs do not answer. */
    ALERT_MOTOR_BUS_SILENT = 2,  /**< 1002: No motor on a CAN bus answers. */
    ALERT_MOTOR_SILENT = 3,  /**< 1003: A motor does not answer. */
    ALERT_MOTOR_FEEDBACK_UNREADABLE = 4,  /**< 1004: A motor answers, but the firmware cannot read its feedback. */
    ALERT_MOTOR_MISSING = 5,  /**< 1005: A motor has given no feedback since the firmware started. */
    ALERT_MOTOR_OVERTEMP = 6,  /**< 1100: A motor overheated. */
    ALERT_MOTOR_TEMP_HIGH = 7,  /**< 1101: A motor is getting hot. */
    ALERT_MOTOR_OVERCURRENT = 8,  /**< 1200: A motor reported too much current. */
    ALERT_MOTOR_DRV_FAULT = 9,  /**< 1201: A motor's driver reported a fault. */
    ALERT_MOTOR_UNDERVOLTAGE = 10,  /**< 1202: A motor reported that its supply voltage is too low. */
    ALERT_MOTOR_BRAKE_OVERVOLT = 11,  /**< 1203: A motor reported that its voltage rose too high while braking. */
    ALERT_MOTOR_REPORTED_FAULT = 12,  /**< 1300: A motor reported a fault or switched itself off. */
    ALERT_MOTOR_ENCODER_ERROR = 13,  /**< 1301: A motor reported an encoder error. */
    ALERT_CAN_BUS_OFF = 14,  /**< 2000: A CAN bus switched itself off after too many errors. */
    ALERT_CAN_TX_FAILURE = 15,  /**< 2001: Sending on a CAN bus keeps failing. */
    ALERT_CAN_ERRORS = 16,  /**< 2002: A CAN bus has many errors. */
    ALERT_CAN_UTILIZATION_HIGH = 17,  /**< 2003: A CAN bus is nearly full. */
    ALERT_IMU_FAILURE = 18,  /**< 3000: The IMU stopped giving data. */
    ALERT_IMU_STALE = 19,  /**< 3001: The IMU data is old. */
    ALERT_IMU_RATE_DROP = 20,  /**< 3002: The IMU sends data too slowly. */
    ALERT_IMU_CALIBRATION_LOW = 21,  /**< 3003: The gravity the IMU measures is not 1 g. */
    ALERT_BMS_COMM_LOSS = 22,  /**< 4000: The battery does not answer. */
    ALERT_BMS_PROTECTION = 23,  /**< 4100: The battery switched on a protection. */
    ALERT_BMS_LOW_SOC = 24,  /**< 4101: The battery is low. */
    ALERT_BMS_CELL_TEMP_HIGH = 25,  /**< 4102: A battery cell is hot. */
    ALERT_FALL_DETECTED = 26,  /**< 5000: The robot fell over. */
    ALERT_TUMBLE_DETECTED = 27,  /**< 5001: The robot is tumbling. */
    ALERT_JOINT_OUT_OF_RANGE = 28,  /**< 5100: A joint moved outside its allowed range. */
    ALERT_POLICY_SPAZ = 29,  /**< 6000: The walking policy asked for wild joint movements. */
    ALERT_INFERENCE_FAILURE = 30,  /**< 6001: The walking policy stopped giving valid results. */
    ALERT_POLICY_LATE = 31,  /**< 6100: The control loop is running late. */
    ALERT_POLICY_DEADLINE_MISS = 32,  /**< 6101: The control loop missed its deadline. */
    ALERT_POLICY_INFERENCE_TIMEOUT = 33,  /**< 6102: A run of the walking policy took too long. */
    ALERT_INFERENCE_JITTER = 34,  /**< 6103: A run of the walking policy took much longer than usual. */
    ALERT_POLICY_FILE_NOT_FOUND = 35,  /**< 6104: The full-body walking policy file was not found. */
    ALERT_POLICY_LOAD_FAILED = 36,  /**< 6105: The full-body walking policy could not be loaded. */
    ALERT_INVALID_GAINS = 37,  /**< 6200: A command asked for motor gains above the allowed range. The firmware limited them. */
    ALERT_WATCHDOG_TIMEOUT = 38  /**< 7000: A firmware thread stopped running. */
} AlertId_E;

#define ALERT_COUNT 39  /**< Alerts in the catalog, and rows in ALERT_CATALOG_DATA. */

/** The alert codes: AlertCondition.code on the wire. */
enum {
    ALERT_CODE_MOTORS_NO_FEEDBACK = 1000,
    ALERT_CODE_MOTORS_LOST = 1001,
    ALERT_CODE_MOTOR_BUS_SILENT = 1002,
    ALERT_CODE_MOTOR_SILENT = 1003,
    ALERT_CODE_MOTOR_FEEDBACK_UNREADABLE = 1004,
    ALERT_CODE_MOTOR_MISSING = 1005,
    ALERT_CODE_MOTOR_OVERTEMP = 1100,
    ALERT_CODE_MOTOR_TEMP_HIGH = 1101,
    ALERT_CODE_MOTOR_OVERCURRENT = 1200,
    ALERT_CODE_MOTOR_DRV_FAULT = 1201,
    ALERT_CODE_MOTOR_UNDERVOLTAGE = 1202,
    ALERT_CODE_MOTOR_BRAKE_OVERVOLT = 1203,
    ALERT_CODE_MOTOR_REPORTED_FAULT = 1300,
    ALERT_CODE_MOTOR_ENCODER_ERROR = 1301,
    ALERT_CODE_CAN_BUS_OFF = 2000,
    ALERT_CODE_CAN_TX_FAILURE = 2001,
    ALERT_CODE_CAN_ERRORS = 2002,
    ALERT_CODE_CAN_UTILIZATION_HIGH = 2003,
    ALERT_CODE_IMU_FAILURE = 3000,
    ALERT_CODE_IMU_STALE = 3001,
    ALERT_CODE_IMU_RATE_DROP = 3002,
    ALERT_CODE_IMU_CALIBRATION_LOW = 3003,
    ALERT_CODE_BMS_COMM_LOSS = 4000,
    ALERT_CODE_BMS_PROTECTION = 4100,
    ALERT_CODE_BMS_LOW_SOC = 4101,
    ALERT_CODE_BMS_CELL_TEMP_HIGH = 4102,
    ALERT_CODE_FALL_DETECTED = 5000,
    ALERT_CODE_TUMBLE_DETECTED = 5001,
    ALERT_CODE_JOINT_OUT_OF_RANGE = 5100,
    ALERT_CODE_POLICY_SPAZ = 6000,
    ALERT_CODE_INFERENCE_FAILURE = 6001,
    ALERT_CODE_POLICY_LATE = 6100,
    ALERT_CODE_POLICY_DEADLINE_MISS = 6101,
    ALERT_CODE_POLICY_INFERENCE_TIMEOUT = 6102,
    ALERT_CODE_INFERENCE_JITTER = 6103,
    ALERT_CODE_POLICY_FILE_NOT_FOUND = 6104,
    ALERT_CODE_POLICY_LOAD_FAILED = 6105,
    ALERT_CODE_INVALID_GAINS = 6200,
    ALERT_CODE_WATCHDOG_TIMEOUT = 7000
};

/** The reason (why) of an alert that has only one. */
#define ALERT_WHY_ONLY_REASON 0

/** The reasons (why) of each alert that has more than one. */
enum {
    ALERT_WHY_MOTORS_NO_FEEDBACK_ALL_SILENT = 1,  /**< None of them answers. */
    ALERT_WHY_MOTORS_NO_FEEDBACK_NONE_READABLE = 2,  /**< They answer, but with nothing the firmware can read. */
    ALERT_WHY_MOTORS_LOST_TOO_MANY = 1,  /**< More motors are silent than the robot can do without. */
    ALERT_WHY_MOTORS_LOST_REQUIRED_MOTOR = 3,  /**< A motor that this robot cannot run without is silent. */
    ALERT_WHY_MOTOR_OVERTEMP_MEASURED = 1,  /**< Its temperature is over the limit. */
    ALERT_WHY_MOTOR_OVERTEMP_REPORTED = 2,  /**< The motor reported that it is overheating. */
    ALERT_WHY_BMS_COMM_LOSS_STOPPED_ANSWERING = 1,  /**< It answered before and then stopped. */
    ALERT_WHY_BMS_COMM_LOSS_NEVER_ANSWERED = 2,  /**< It has not answered since the firmware started. */
    ALERT_WHY_JOINT_OUT_OF_RANGE_BELOW_LOWER_LIMIT = 1,  /**< It is below its lower limit. */
    ALERT_WHY_JOINT_OUT_OF_RANGE_ABOVE_UPPER_LIMIT = 2,  /**< It is above its upper limit. */
    ALERT_WHY_INVALID_GAINS_STIFFNESS = 1,  /**< The stiffness (kp) was too high. */
    ALERT_WHY_INVALID_GAINS_DAMPING = 2  /**< The damping (kd) was too high. */
};

#endif /* ASIMOV_PROTOCOL_ALERT_CATALOG_GENERATED_H */
