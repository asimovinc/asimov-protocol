# Asimov alert catalog

`catalog.json` is the one list of the robot's alerts. The firmware sends an
alert by its code; the Edge, the Manager, the Cockpit and the SDK show what the
catalog says about that code.

## What an alert is on the wire

An `AlertCondition` (`proto/asimov_diagnostics.proto`) carries numbers only:

| Field | Meaning |
|---|---|
| `code` | the alert's number in this catalog |
| `parts` | the affected parts, one bit each |
| `why` | the reason, from the alert's own list; 0 when it has only one |
| `reading`, `limit` | the measured value and what it was compared with |
| `reaction` | what the robot did: only told the user, or stopped |

The firmware decides the reaction (its `alert_reactions.c`) and sends it. The
catalog does not say which alerts stop the robot, and a reader never works it
out from the code or the severity.

## What a code says

A code has four digits, `S G NN`:

| Digit | Says | Example: 1003, `MOTOR_SILENT` |
|---|---|---|
| `S` | the subsystem | 1: Motors |
| `G` | the group in that subsystem | 0: Link (answering and feedback) |
| `NN` | which alert of the group | 03 |

The subsystem and the group say **what a person checks or fixes**. They never
say how serious the alert is, what the robot does about it, or which robot
model it is for: those can change, and a code cannot. `NN` only tells the
alerts of one group apart. It carries no order and no meaning: a new alert
takes the next free number of its group.

The subsystems and groups are listed in `subsystems` at the top of the catalog:

| Codes | Subsystem | Groups |
|---|---|---|
| 1xxx | Motors | 10 link (answering and feedback), 11 thermal, 12 electrical (as the drive reports it), 13 reported faults and sensors |
| 2xxx | Communication | 20 CAN buses, 21 the link between the Pi and the controller |
| 3xxx | Sensors | 30 IMU |
| 4xxx | Power | 40 battery link, 41 battery state |
| 5xxx | Safety | 50 posture, 51 joint limits, 52 safety devices |
| 6xxx | Control | 60 policy output, 61 timing, 62 commands |
| 7xxx | System | 70 firmware threads |

Groups 21 and 52 have no alert yet. They are listed so that nothing else takes
their numbers. Subsystems 8 and 9 are free.

Two rules decide where an alert goes when it could sit in two places:

1. An alert about a **device that does not answer** stays with the device: a
   silent motor is in Motors, a silent battery in Power. Communication is for
   alerts about the link itself.
2. **Safety** is for what the robot or a safety device did: a fall, a joint
   past its range, later an E-stop. It never means "the alerts that stop the
   robot": that would put the reaction into the number.

## An entry

```json
{
  "code": 1100, "name": "MOTOR_OVERTEMP", "severity": "critical", "parts": "motor",
  "title": "A motor overheated.",
  "why": [
    { "value": 1, "name": "MEASURED", "text": "Its temperature is over the limit." },
    { "value": 2, "name": "REPORTED", "text": "The motor reported that it is overheating." }
  ],
  "reading": { "unit": "°C", "of": "temperature of the hottest named motor" },
  "check": "Let the robot cool down, then restart it. If the same joint overheats again, check that it moves freely."
}
```

| Key | Meaning |
|---|---|
| `code` | The number on the wire: subsystem, group, and the alert's number in the group. |
| `name` | The constant in each language (next section). |
| `severity` | `critical`, `warning` or `info`. For display only. |
| `parts` | The kind of part the bits of `parts` name. One of `part_kinds`, listed at the top of the catalog: `robot` (the whole robot, no bits), `motor`, `joint`, `bus`, `thread`, `battery_protection`. |
| `title` | One sentence: what is wrong. |
| `why` | Optional. The reasons the alert can give, when it has more than one. Values start at 1. |
| `retired_why` | Optional. The reasons the alert once gave and no longer does, each with its value and name. A value listed here is never given to another reason. |
| `reading` | Optional. The unit of `reading` and `limit`, and what is measured. |
| `check` | What the user can do about it. |

The parts of a `thread` or a `battery_protection` have fixed names, listed with
the part kind. The names of motors, joints and buses depend on the robot, so
the reader supplies them.

## The name in each language

| Language | Constant | Its value |
|---|---|---|
| Python | `AlertId.MOTOR_OVERTEMP` | the code, 1100 |
| TypeScript | `AlertId.MOTOR_OVERTEMP` | the code, 1100 |
| C | `ALERT_CODE_MOTOR_OVERTEMP` | the code, 1100 |
| C | `ALERT_MOTOR_OVERTEMP` (`AlertId_E`) | **not the code**: the alert's row in the catalog table, counted from 0 in order of code |

The firmware keeps one entry per alert in its own tables (the alerts present,
the causes of a stop, the reactions) and indexes them with `ALERT_...`. That
row number changes when an alert with a lower code is added. It never leaves
the firmware: what is sent and logged is the code.

## Add or change an alert

1. Pick the code. Find the subsystem and the group by what a person would
   check or fix (the two rules above), and take the next free number of that
   group. An alert that fits no group gets a new group in its subsystem: add
   the group to `subsystems`.
2. Edit `catalog.json`. Keep the alerts in order of their code.
   - Never change an alert's code, and never give a removed alert's code to
     another alert: a reader with an older catalog would show the wrong text.
   - Never change the value of a reason, for the same cause. Add a new one.
   - When you remove an alert, add its code and name to `retired` at the top of
     the catalog. When you remove a reason, add its value and name to the
     alert's `retired_why`. The check refuses a catalog in which an alert or a
     reason takes a number listed there, or an alert takes a removed alert's
     name.
   - CI compares the catalog with the one of the commit your change is based
     on (`check-history.mjs`, next to `buf breaking`), and fails when a code or
     a reason value of that catalog is neither in use nor listed as removed.
     To run it yourself: `node pkg/alerts/check-history.mjs <the earlier catalog.json>`.
3. In the firmware, give the alert a line in
   `firmware/source/alert_manager/alert_reactions.c` (stop the robot, or only
   tell), and raise it where the fault is detected.
4. Run `./scripts/generate-docker.sh` and commit `gen/` in a commit of its own.

The catalog itself sets no limit on the number of alerts. A telemetry frame
does: its two lists, `RobotState.alerts` and `StopRecord.causes`, hold 64
entries each (`max_count` in `proto/asimov_state.proto` and
`proto/asimov_diagnostics.proto`), and the firmware's build fails when the
catalog has more alerts than that. The firmware's own tables have one entry
per alert and grow with the catalog. To go past 64, raise the two `max_count`
values: one alert more adds about 100 bytes to the largest frame (about 50
in each list). Two of the firmware's unit tests keep a set of alerts in one
64-bit word and fail to build when the catalog outgrows it
(`test_stop_record.c` at 64 alerts, `test_netrx_epoch_reacquisition.c` past
64): widen them in the same change.

## The numbers before the 4-digit codes

Before the 4-digit codes, an alert's number was counted from 0, and until
protocol version 2 it was also its severity range (0 to 15 critical, 16 to 31
warning, 32 to 47 info). Logs and notes from that time use those numbers. They
are not codes of this catalog, so `retired` does not list them: the catalog
got a new format with the codes (`catalog_version` 3), and the history check
does not compare a catalog with one of another format. To read an old log:

| Old | Code | Name |
|---|---|---|
| 0 | 1000 | `MOTORS_NO_FEEDBACK` (was `MOTOR_COMM_LOSS`) |
| 1 | 1200 | `MOTOR_OVERCURRENT` |
| 2 | 1100 | `MOTOR_OVERTEMP` |
| 3 | 3000 | `IMU_FAILURE` |
| 4 | 7000 | `WATCHDOG_TIMEOUT` |
| 5 | 1301 | `MOTOR_ENCODER_ERROR` |
| 6 | 1300 | `MOTOR_REPORTED_FAULT` |
| 7 | 5000 | `FALL_DETECTED` |
| 8 | 6000 | `POLICY_SPAZ` |
| 9 | 5001 | `TUMBLE_DETECTED` |
| 10 | 1001 | `MOTORS_LOST` (was `MOTOR_PARTIAL_LOSS`; a silent bus is now 1002) |
| 11 | 5100 | `JOINT_OUT_OF_RANGE` |
| 12 | 4000 | `BMS_COMM_LOSS` |
| 13 | 4100 | `BMS_PROTECTION` |
| 14 | 6001 | `INFERENCE_FAILURE` |
| 16 | 1201 | `MOTOR_DRV_FAULT` |
| 17 | 1101 | `MOTOR_TEMP_HIGH` |
| 18 | none | `IMU_DEGRADED`, removed |
| 19 | 2002 | `CAN_ERRORS` |
| 20 | 6100 | `POLICY_LATE` |
| 21 | none | `CAN_TIMEOUT`, removed |
| 22 | 2000 | `CAN_BUS_OFF` |
| 23 | 2001 | `CAN_TX_FAILURE` |
| 24 | 1202 | `MOTOR_UNDERVOLTAGE` |
| 25 | 1203 | `MOTOR_BRAKE_OVERVOLT` |
| 26 | 2003 | `CAN_UTILIZATION_HIGH` |
| 27 | 4101 | `BMS_LOW_SOC` |
| 28 | 6200 | `INVALID_GAINS` |
| 32 | none | `MODE_CHANGE`, removed |
| 33 | none | `CALIBRATION_NEEDED`, removed |
| 34 | 3001 | `IMU_STALE` |
| 35 | 3003 | `IMU_CALIBRATION_LOW` |
| 36 | 6102 | `POLICY_INFERENCE_TIMEOUT` |
| 37 | 6101 | `POLICY_DEADLINE_MISS` |
| 38 | 1005 | `MOTOR_MISSING` |
| 39 | 6103 | `INFERENCE_JITTER` |
| 40 | 3002 | `IMU_RATE_DROP` |
| 41 | 4102 | `BMS_CELL_TEMP_HIGH` |
| 48 | 1002 | `MOTOR_BUS_SILENT` |
| 49 | 1003 | `MOTOR_SILENT` |
| 50 | 1004 | `MOTOR_FEEDBACK_UNREADABLE` |

The last three are new with protocol version 2. Only development builds from
before the 4-digit codes sent them as 48, 49 and 50. Such a build and a build
with 4-digit codes both say protocol version 2, so they do not refuse each
other: the reader shows every alert as unknown, and nothing that waits for
one alert (such as the low-battery warning) acts. A stop is still shown,
because it does not go by the code. Update both boards together.

## What is generated

`scripts/generate.sh` checks the catalog (`schema.mjs`) and writes it out
(`generate.mjs`) as:

- C: `alert_catalog.generated.h` (the alerts, their codes, severities, part
  kinds, the bit of each named part, reasons) and
  `alert_catalog_data.generated.{h,c}` (the rows);
- Python: `_alert_catalog.py`;
- TypeScript: `_alert_catalog.generated.ts`.

The lookup functions that read the rows are written by hand in
`pkg/{c,python,ts}`: `get_alert_definition` in each, with the part names and the
reason text beside it.
