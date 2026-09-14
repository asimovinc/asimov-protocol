# Generated from pkg/faults/catalog.json by scripts/generate.sh. Do not edit.

ERROR_FLAGS_WORD_BITS = 32
FAULT_DAMP_LATCHED_FLAG = 1
KNOWN_ERROR_FLAGS_MASK = 65407

FAULT_CATALOG = (
    {
        "alert_id": 0,
        "bit": 1,
        "flag": 2,
        "identity": "motor_comm_loss",
        "operator_copy": "Motor communication was lost.",
    },
    {
        "alert_id": 1,
        "bit": 2,
        "flag": 4,
        "identity": "motor_overcurrent",
        "operator_copy": "A motor drew too much current.",
    },
    {
        "alert_id": 2,
        "bit": 3,
        "flag": 8,
        "identity": "motor_overtemp",
        "operator_copy": "A motor became too hot.",
    },
    {
        "alert_id": 3,
        "bit": 4,
        "flag": 16,
        "identity": "imu_failure",
        "operator_copy": "The IMU stopped reporting correctly.",
    },
    {
        "alert_id": 4,
        "bit": 5,
        "flag": 32,
        "identity": "watchdog_timeout",
        "operator_copy": "A firmware thread stopped responding.",
    },
    {
        "alert_id": 5,
        "bit": 6,
        "flag": 64,
        "identity": "motor_encoder_error",
        "operator_copy": "A motor encoder reported an error.",
    },
    {
        "alert_id": 7,
        "bit": 8,
        "flag": 256,
        "identity": "fall_detected",
        "operator_copy": "A fall was detected.",
    },
    {
        "alert_id": 8,
        "bit": 9,
        "flag": 512,
        "identity": "policy_spaz",
        "operator_copy": "The motion policy became unstable.",
    },
    {
        "alert_id": 9,
        "bit": 10,
        "flag": 1024,
        "identity": "tumble_detected",
        "operator_copy": "A tumble was detected.",
    },
    {
        "alert_id": 10,
        "bit": 11,
        "flag": 2048,
        "identity": "motor_partial_loss",
        "operator_copy": "Some motors stopped responding.",
    },
    {
        "alert_id": 11,
        "bit": 12,
        "flag": 4096,
        "identity": "joint_out_of_range",
        "operator_copy": "A joint moved outside its configured limit.",
    },
    {
        "alert_id": 12,
        "bit": 13,
        "flag": 8192,
        "identity": "bms_comm_loss",
        "operator_copy": "Battery management communication was lost.",
    },
    {
        "alert_id": 13,
        "bit": 14,
        "flag": 16384,
        "identity": "bms_protection",
        "operator_copy": "The battery management system reported a protection condition.",
    },
    {
        "alert_id": 14,
        "bit": 15,
        "flag": 32768,
        "identity": "inference_failure",
        "operator_copy": "The motion policy stopped producing valid results.",
    },
)
