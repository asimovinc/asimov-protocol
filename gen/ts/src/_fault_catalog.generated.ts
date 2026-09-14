// Generated from pkg/faults/catalog.json by scripts/generate.sh. Do not edit.

export const ERROR_FLAGS_WORD_BITS = 32;
export const FAULT_DAMP_LATCHED_FLAG = 1;
export const KNOWN_ERROR_FLAGS_MASK = 65407;

export const FAULT_CATALOG = [
  {
    alertId: 0,
    bit: 1,
    flag: 2,
    identity: "motor_comm_loss",
    operatorCopy: "Motor communication was lost.",
  },
  {
    alertId: 1,
    bit: 2,
    flag: 4,
    identity: "motor_overcurrent",
    operatorCopy: "A motor drew too much current.",
  },
  {
    alertId: 2,
    bit: 3,
    flag: 8,
    identity: "motor_overtemp",
    operatorCopy: "A motor became too hot.",
  },
  {
    alertId: 3,
    bit: 4,
    flag: 16,
    identity: "imu_failure",
    operatorCopy: "The IMU stopped reporting correctly.",
  },
  {
    alertId: 4,
    bit: 5,
    flag: 32,
    identity: "watchdog_timeout",
    operatorCopy: "A firmware thread stopped responding.",
  },
  {
    alertId: 5,
    bit: 6,
    flag: 64,
    identity: "motor_encoder_error",
    operatorCopy: "A motor encoder reported an error.",
  },
  {
    alertId: 7,
    bit: 8,
    flag: 256,
    identity: "fall_detected",
    operatorCopy: "A fall was detected.",
  },
  {
    alertId: 8,
    bit: 9,
    flag: 512,
    identity: "policy_spaz",
    operatorCopy: "The motion policy became unstable.",
  },
  {
    alertId: 9,
    bit: 10,
    flag: 1024,
    identity: "tumble_detected",
    operatorCopy: "A tumble was detected.",
  },
  {
    alertId: 10,
    bit: 11,
    flag: 2048,
    identity: "motor_partial_loss",
    operatorCopy: "Some motors stopped responding.",
  },
  {
    alertId: 11,
    bit: 12,
    flag: 4096,
    identity: "joint_out_of_range",
    operatorCopy: "A joint moved outside its configured limit.",
  },
  {
    alertId: 12,
    bit: 13,
    flag: 8192,
    identity: "bms_comm_loss",
    operatorCopy: "Battery management communication was lost.",
  },
  {
    alertId: 13,
    bit: 14,
    flag: 16384,
    identity: "bms_protection",
    operatorCopy: "The battery management system reported a protection condition.",
  },
  {
    alertId: 14,
    bit: 15,
    flag: 32768,
    identity: "inference_failure",
    operatorCopy: "The motion policy stopped producing valid results.",
  },
] as const;
