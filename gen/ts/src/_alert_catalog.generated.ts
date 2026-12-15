// Generated from pkg/alerts/catalog.json by scripts/generate.sh. Do not edit.

/** How serious an alert is, most serious first. For display: it decides nothing on the robot. */
export const AlertSeverity = {
  Critical: 0,
  Warning: 1,
  Info: 2,
} as const;
export type AlertSeverityValue = typeof AlertSeverity[keyof typeof AlertSeverity];
export type AlertSeverityName = "critical" | "warning" | "info";

/** The alert codes carried by `AlertCondition.code`. */
export const AlertId = {
  MOTORS_NO_FEEDBACK: 1000,
  MOTORS_LOST: 1001,
  MOTOR_BUS_SILENT: 1002,
  MOTOR_SILENT: 1003,
  MOTOR_FEEDBACK_UNREADABLE: 1004,
  MOTOR_MISSING: 1005,
  MOTOR_OVERTEMP: 1100,
  MOTOR_TEMP_HIGH: 1101,
  MOTOR_OVERCURRENT: 1200,
  MOTOR_DRV_FAULT: 1201,
  MOTOR_UNDERVOLTAGE: 1202,
  MOTOR_BRAKE_OVERVOLT: 1203,
  MOTOR_REPORTED_FAULT: 1300,
  MOTOR_ENCODER_ERROR: 1301,
  CAN_BUS_OFF: 2000,
  CAN_TX_FAILURE: 2001,
  CAN_ERRORS: 2002,
  CAN_UTILIZATION_HIGH: 2003,
  IMU_FAILURE: 3000,
  IMU_STALE: 3001,
  IMU_RATE_DROP: 3002,
  IMU_CALIBRATION_LOW: 3003,
  BMS_COMM_LOSS: 4000,
  BMS_PROTECTION: 4100,
  BMS_LOW_SOC: 4101,
  BMS_CELL_TEMP_HIGH: 4102,
  FALL_DETECTED: 5000,
  TUMBLE_DETECTED: 5001,
  JOINT_OUT_OF_RANGE: 5100,
  POLICY_SPAZ: 6000,
  INFERENCE_FAILURE: 6001,
  POLICY_LATE: 6100,
  POLICY_DEADLINE_MISS: 6101,
  POLICY_INFERENCE_TIMEOUT: 6102,
  INFERENCE_JITTER: 6103,
  POLICY_FILE_NOT_FOUND: 6104,
  POLICY_LOAD_FAILED: 6105,
  INVALID_GAINS: 6200,
  WATCHDOG_TIMEOUT: 7000,
} as const;
export type AlertIdValue = typeof AlertId[keyof typeof AlertId];

export const ALERT_COUNT = 39;

export type AlertPartKindName = "robot" | "motor" | "joint" | "bus" | "thread" | "battery_protection";

export interface PartKindEntry {
  readonly name: AlertPartKindName;
  readonly meaning: string;
  readonly names: readonly string[];
}

export interface AlertReasonEntry {
  readonly value: number;
  readonly name: string;
  readonly text: string;
}

export interface AlertCatalogEntry {
  readonly code: number;
  readonly name: string;
  readonly severity: AlertSeverityName;
  readonly parts: AlertPartKindName;
  readonly title: string;
  readonly why: readonly AlertReasonEntry[];
  readonly reading: { readonly unit: string; readonly of: string } | null;
  readonly check: string;
}

export const PART_KIND_DATA: readonly PartKindEntry[] = [
  {
    "name": "robot",
    "meaning": "The alert is about the whole robot. The parts field is 0.",
    "names": []
  },
  {
    "name": "motor",
    "meaning": "One bit per motor: bit n is motor n of the robot profile.",
    "names": []
  },
  {
    "name": "joint",
    "meaning": "One bit per joint: bit n is joint n of the robot profile, in the order of its motors.",
    "names": []
  },
  {
    "name": "bus",
    "meaning": "One bit per CAN bus: bit n is CAN bus n of the robot profile.",
    "names": []
  },
  {
    "name": "thread",
    "meaning": "One bit per firmware thread.",
    "names": [
      "imu",
      "policy",
      "netrx",
      "nettx",
      "watchdog",
      "power"
    ]
  },
  {
    "name": "battery_protection",
    "meaning": "One bit per protection the battery reports, in the battery's own order.",
    "names": [
      "cell overvoltage",
      "cell undervoltage",
      "pack overvoltage",
      "pack undervoltage",
      "too hot to charge",
      "too cold to charge",
      "too hot to discharge",
      "too cold to discharge",
      "charge overcurrent",
      "discharge overcurrent",
      "short circuit",
      "front-end chip error",
      "switched off by software"
    ]
  }
];

export const ALERT_CATALOG_DATA: readonly AlertCatalogEntry[] = [
  {
    "code": 1000,
    "name": "MOTORS_NO_FEEDBACK",
    "severity": "critical",
    "parts": "robot",
    "title": "No motor gives feedback.",
    "why": [
      {
        "value": 1,
        "name": "ALL_SILENT",
        "text": "None of them answers."
      },
      {
        "value": 2,
        "name": "NONE_READABLE",
        "text": "They answer, but with nothing the firmware can read."
      }
    ],
    "reading": null,
    "check": "Check that the motors have power and that the CAN cables to the controller are plugged in. Then restart the robot."
  },
  {
    "code": 1001,
    "name": "MOTORS_LOST",
    "severity": "critical",
    "parts": "motor",
    "title": "Motors the robot needs do not answer.",
    "why": [
      {
        "value": 1,
        "name": "TOO_MANY",
        "text": "More motors are silent than the robot can do without."
      },
      {
        "value": 3,
        "name": "REQUIRED_MOTOR",
        "text": "A motor that this robot cannot run without is silent."
      }
    ],
    "reading": {
      "unit": "motors",
      "of": "motors without a reply"
    },
    "check": "Check the power and the CAN cable of the named motors. Then restart the robot."
  },
  {
    "code": 1002,
    "name": "MOTOR_BUS_SILENT",
    "severity": "critical",
    "parts": "bus",
    "title": "No motor on a CAN bus answers.",
    "why": [],
    "reading": {
      "unit": "motors",
      "of": "motors on the named buses"
    },
    "check": "Check the CAN cable from the controller to the named bus, and the power of its motors. Then restart the robot."
  },
  {
    "code": 1003,
    "name": "MOTOR_SILENT",
    "severity": "warning",
    "parts": "motor",
    "title": "A motor does not answer.",
    "why": [],
    "reading": null,
    "check": "The robot keeps running without it. Stop the robot when it is safe, then check the power and the CAN cable of the named motors."
  },
  {
    "code": 1004,
    "name": "MOTOR_FEEDBACK_UNREADABLE",
    "severity": "warning",
    "parts": "motor",
    "title": "A motor answers, but the firmware cannot read its feedback.",
    "why": [],
    "reading": null,
    "check": "Check the CAN ID and the type of the named motors. On a test bench, check that the CAN interface is not in loopback."
  },
  {
    "code": 1005,
    "name": "MOTOR_MISSING",
    "severity": "info",
    "parts": "motor",
    "title": "A motor has given no feedback since the firmware started.",
    "why": [],
    "reading": null,
    "check": "Check the power and the CAN cable of the named motors."
  },
  {
    "code": 1100,
    "name": "MOTOR_OVERTEMP",
    "severity": "critical",
    "parts": "motor",
    "title": "A motor overheated.",
    "why": [
      {
        "value": 1,
        "name": "MEASURED",
        "text": "Its temperature is over the limit."
      },
      {
        "value": 2,
        "name": "REPORTED",
        "text": "The motor reported that it is overheating."
      }
    ],
    "reading": {
      "unit": "°C",
      "of": "temperature of the hottest named motor, when the firmware measured it over the limit"
    },
    "check": "Let the robot cool down, then restart it. If the same joint overheats again, check that it moves freely."
  },
  {
    "code": 1101,
    "name": "MOTOR_TEMP_HIGH",
    "severity": "warning",
    "parts": "motor",
    "title": "A motor is getting hot.",
    "why": [],
    "reading": {
      "unit": "°C",
      "of": "temperature of the hottest named motor"
    },
    "check": "Give the robot a rest before the motor overheats."
  },
  {
    "code": 1200,
    "name": "MOTOR_OVERCURRENT",
    "severity": "critical",
    "parts": "motor",
    "title": "A motor reported too much current.",
    "why": [],
    "reading": null,
    "check": "Check that nothing blocks the joint. Then restart the robot."
  },
  {
    "code": 1201,
    "name": "MOTOR_DRV_FAULT",
    "severity": "warning",
    "parts": "motor",
    "title": "A motor's driver reported a fault.",
    "why": [],
    "reading": null,
    "check": "If the same motor keeps reporting it, the motor needs service."
  },
  {
    "code": 1202,
    "name": "MOTOR_UNDERVOLTAGE",
    "severity": "warning",
    "parts": "motor",
    "title": "A motor reported that its supply voltage is too low.",
    "why": [],
    "reading": null,
    "check": "Check the battery charge and the motor's power cable."
  },
  {
    "code": 1203,
    "name": "MOTOR_BRAKE_OVERVOLT",
    "severity": "warning",
    "parts": "motor",
    "title": "A motor reported that its voltage rose too high while braking.",
    "why": [],
    "reading": null,
    "check": "If the same motor keeps reporting it, contact Menlo."
  },
  {
    "code": 1300,
    "name": "MOTOR_REPORTED_FAULT",
    "severity": "critical",
    "parts": "motor",
    "title": "A motor reported a fault or switched itself off.",
    "why": [],
    "reading": {
      "unit": "code",
      "of": "the status or error code the first named motor sent"
    },
    "check": "Restart the robot. If the same motor reports it again, note the code and contact Menlo."
  },
  {
    "code": 1301,
    "name": "MOTOR_ENCODER_ERROR",
    "severity": "critical",
    "parts": "motor",
    "title": "A motor reported an encoder error.",
    "why": [],
    "reading": null,
    "check": "Restart the robot. If the same motor reports it again, the motor needs service."
  },
  {
    "code": 2000,
    "name": "CAN_BUS_OFF",
    "severity": "warning",
    "parts": "bus",
    "title": "A CAN bus switched itself off after too many errors.",
    "why": [],
    "reading": null,
    "check": "Check the CAN cables and connectors of the named bus."
  },
  {
    "code": 2001,
    "name": "CAN_TX_FAILURE",
    "severity": "warning",
    "parts": "bus",
    "title": "Sending on a CAN bus keeps failing.",
    "why": [],
    "reading": {
      "unit": "sends",
      "of": "failed sends in a row on the worst named bus"
    },
    "check": "Check the CAN cables and connectors of the named bus."
  },
  {
    "code": 2002,
    "name": "CAN_ERRORS",
    "severity": "warning",
    "parts": "bus",
    "title": "A CAN bus has many errors.",
    "why": [],
    "reading": {
      "unit": "errors/s",
      "of": "errors on the worst named bus"
    },
    "check": "Check the CAN cables and connectors of the named bus."
  },
  {
    "code": 2003,
    "name": "CAN_UTILIZATION_HIGH",
    "severity": "warning",
    "parts": "bus",
    "title": "A CAN bus is nearly full.",
    "why": [],
    "reading": {
      "unit": "frames/s",
      "of": "frames sent on the busiest named bus"
    },
    "check": "If it stays, send the firmware log to Menlo."
  },
  {
    "code": 3000,
    "name": "IMU_FAILURE",
    "severity": "critical",
    "parts": "robot",
    "title": "The IMU stopped giving data.",
    "why": [],
    "reading": {
      "unit": "code",
      "of": "the error code of the IMU driver"
    },
    "check": "Restart the robot. If it happens again, the IMU or its cable needs service."
  },
  {
    "code": 3001,
    "name": "IMU_STALE",
    "severity": "info",
    "parts": "robot",
    "title": "The IMU data is old.",
    "why": [],
    "reading": {
      "unit": "ms",
      "of": "age of the newest IMU data"
    },
    "check": "If it stays, restart the robot."
  },
  {
    "code": 3002,
    "name": "IMU_RATE_DROP",
    "severity": "info",
    "parts": "robot",
    "title": "The IMU sends data too slowly.",
    "why": [],
    "reading": {
      "unit": "Hz",
      "of": "IMU updates per second"
    },
    "check": "If it stays, restart the robot."
  },
  {
    "code": 3003,
    "name": "IMU_CALIBRATION_LOW",
    "severity": "info",
    "parts": "robot",
    "title": "The gravity the IMU measures is not 1 g.",
    "why": [],
    "reading": {
      "unit": "g",
      "of": "size of the measured gravity"
    },
    "check": "Keep the robot still for a moment. If it stays, the IMU needs calibrating."
  },
  {
    "code": 4000,
    "name": "BMS_COMM_LOSS",
    "severity": "critical",
    "parts": "robot",
    "title": "The battery does not answer.",
    "why": [
      {
        "value": 1,
        "name": "STOPPED_ANSWERING",
        "text": "It answered before and then stopped."
      },
      {
        "value": 2,
        "name": "NEVER_ANSWERED",
        "text": "It has not answered since the firmware started."
      }
    ],
    "reading": {
      "unit": "s",
      "of": "time since the firmware first asked, for a battery that never answered"
    },
    "check": "Check that the battery is switched on and its data cable is plugged in. Then restart the robot."
  },
  {
    "code": 4100,
    "name": "BMS_PROTECTION",
    "severity": "critical",
    "parts": "battery_protection",
    "title": "The battery switched on a protection.",
    "why": [],
    "reading": null,
    "check": "Check the battery's charge and temperature. Restart the robot once the battery is back to normal."
  },
  {
    "code": 4101,
    "name": "BMS_LOW_SOC",
    "severity": "warning",
    "parts": "robot",
    "title": "The battery is low.",
    "why": [],
    "reading": {
      "unit": "%",
      "of": "battery charge"
    },
    "check": "Sit the robot down and charge the battery. If the battery runs out, the robot goes limp."
  },
  {
    "code": 4102,
    "name": "BMS_CELL_TEMP_HIGH",
    "severity": "info",
    "parts": "robot",
    "title": "A battery cell is hot.",
    "why": [],
    "reading": {
      "unit": "°C",
      "of": "temperature of the hottest cell"
    },
    "check": "Give the robot a rest and let the battery cool down."
  },
  {
    "code": 5000,
    "name": "FALL_DETECTED",
    "severity": "critical",
    "parts": "robot",
    "title": "The robot fell over.",
    "why": [],
    "reading": {
      "unit": "g",
      "of": "gravity along the body's up axis (-1 when the robot is upright)"
    },
    "check": "Put the robot back on its stand and check it for damage. Then restart it."
  },
  {
    "code": 5001,
    "name": "TUMBLE_DETECTED",
    "severity": "critical",
    "parts": "robot",
    "title": "The robot is tumbling.",
    "why": [],
    "reading": {
      "unit": "rad/s",
      "of": "how fast the body is turning"
    },
    "check": "Put the robot back on its stand and check it for damage. Then restart it."
  },
  {
    "code": 5100,
    "name": "JOINT_OUT_OF_RANGE",
    "severity": "critical",
    "parts": "joint",
    "title": "A joint moved outside its allowed range.",
    "why": [
      {
        "value": 1,
        "name": "BELOW_LOWER_LIMIT",
        "text": "It is below its lower limit."
      },
      {
        "value": 2,
        "name": "ABOVE_UPPER_LIMIT",
        "text": "It is above its upper limit."
      }
    ],
    "reading": {
      "unit": "rad",
      "of": "position of the first named joint"
    },
    "check": "Move the joint back inside its range by hand, then restart the robot. If the joint was inside its range, its zero position needs calibrating."
  },
  {
    "code": 6000,
    "name": "POLICY_SPAZ",
    "severity": "critical",
    "parts": "robot",
    "title": "The walking policy asked for wild joint movements.",
    "why": [],
    "reading": {
      "unit": "joints",
      "of": "joints asked to jump in one step"
    },
    "check": "Restart the robot. If it happens again, send the firmware log to Menlo."
  },
  {
    "code": 6001,
    "name": "INFERENCE_FAILURE",
    "severity": "critical",
    "parts": "robot",
    "title": "The walking policy stopped giving valid results.",
    "why": [],
    "reading": {
      "unit": "runs",
      "of": "failed policy runs in a row"
    },
    "check": "Restart the robot. If it happens again, send the firmware log to Menlo."
  },
  {
    "code": 6100,
    "name": "POLICY_LATE",
    "severity": "warning",
    "parts": "robot",
    "title": "The control loop is running late.",
    "why": [],
    "reading": {
      "unit": "ms",
      "of": "the newest control cycle"
    },
    "check": "If it stays, restart the robot and send the firmware log to Menlo."
  },
  {
    "code": 6101,
    "name": "POLICY_DEADLINE_MISS",
    "severity": "info",
    "parts": "robot",
    "title": "The control loop missed its deadline.",
    "why": [],
    "reading": {
      "unit": "ms",
      "of": "the newest control cycle"
    },
    "check": "If it stays, send the firmware log to Menlo."
  },
  {
    "code": 6102,
    "name": "POLICY_INFERENCE_TIMEOUT",
    "severity": "info",
    "parts": "robot",
    "title": "A run of the walking policy took too long.",
    "why": [],
    "reading": {
      "unit": "ms",
      "of": "the newest policy run"
    },
    "check": "If it stays, send the firmware log to Menlo."
  },
  {
    "code": 6103,
    "name": "INFERENCE_JITTER",
    "severity": "info",
    "parts": "robot",
    "title": "A run of the walking policy took much longer than usual.",
    "why": [],
    "reading": {
      "unit": "ms",
      "of": "the newest policy run"
    },
    "check": "If it stays, send the firmware log to Menlo."
  },
  {
    "code": 6104,
    "name": "POLICY_FILE_NOT_FOUND",
    "severity": "critical",
    "parts": "robot",
    "title": "The full-body walking policy file was not found.",
    "why": [],
    "reading": null,
    "check": "Check the selected path in the firmware log, provision the model there, and restart the firmware."
  },
  {
    "code": 6105,
    "name": "POLICY_LOAD_FAILED",
    "severity": "critical",
    "parts": "robot",
    "title": "The full-body walking policy could not be loaded.",
    "why": [],
    "reading": null,
    "check": "Check the firmware log for the load error, fix or replace the selected model, and restart the firmware."
  },
  {
    "code": 6200,
    "name": "INVALID_GAINS",
    "severity": "warning",
    "parts": "motor",
    "title": "A command asked for motor gains above the allowed range. The firmware limited them.",
    "why": [
      {
        "value": 1,
        "name": "STIFFNESS",
        "text": "The stiffness (kp) was too high."
      },
      {
        "value": 2,
        "name": "DAMPING",
        "text": "The damping (kd) was too high."
      }
    ],
    "reading": {
      "unit": "gain",
      "of": "the gain that was asked for"
    },
    "check": "Lower the gains in the program that commands the robot."
  },
  {
    "code": 7000,
    "name": "WATCHDOG_TIMEOUT",
    "severity": "critical",
    "parts": "thread",
    "title": "A firmware thread stopped running.",
    "why": [],
    "reading": {
      "unit": "checks",
      "of": "checks in a row that the slowest named thread missed"
    },
    "check": "Restart the robot. If it happens again, send the firmware log to Menlo."
  }
];
