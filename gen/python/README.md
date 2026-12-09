<p align="center">
  <a href="https://menlo.ai"><img src="https://docs.menlo.ai/menlo-logo.svg" alt="Menlo" width="160"></a>
</p>

# asimov-protocol

The wire contract of the Asimov robot, as generated Python protobuf bindings: the
`RobotCommand` a controller sends, the `RobotState` the robot reports, and the messages
around them. Every Menlo component that talks to the robot imports this package, so one
process holds one set of descriptors.

```bash
pip install asimov-protocol
```

```python
from asimov_protocol.v1 import asimov_command_pb2, asimov_common_pb2, asimov_state_pb2

cmd = asimov_command_pb2.RobotCommand()
cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
payload = cmd.SerializeToString()

state = asimov_state_pb2.RobotState()
state.ParseFromString(payload_from_the_robot)
```

An alert on the wire (`RobotState.alerts`, `RobotState.stop.causes`) carries
numbers only. The catalog gives them their meaning:

```python
from asimov_protocol import AlertId, get_alert_definition

assert AlertId.BMS_LOW_SOC == 4101

for alert in robot_state.alerts:
    definition = get_alert_definition(alert.code)
    if definition is None:
        print(f"Unknown alert {alert.code}")   # from a newer firmware: show it, do not drop it
        continue
    print(
        definition.title,                                  # "A motor overheated."
        definition.part_labels(alert.parts, joint_names),  # ("L_Knee",)
        definition.why_text(alert.why),                    # "Its temperature is over the limit."
        alert.reading if alert.HasField("reading") else None,
        definition.reading.unit if definition.reading else None,   # "°C"
        definition.check,                                  # what the user can do
    )
```

`RobotState.stopped` says whether the robot is stopped, and `RobotState.stop`
says why: its `causes` are alerts as they were when they stopped the robot, and
`commanded` is true for an operator's stop command. Which alerts stop the robot
is the firmware's decision: read `alert.reaction`, never the severity.

Ships `.pyi` stubs + `py.typed` (mypy/pyright work out of the box). The
`protobuf` dependency floor tracks the generator version pinned in
`buf.gen.yaml` (repo root) — bump both together.

## Versioning

- **MAJOR** is the wire version the messages carry, `asimov_protocol.PROTOCOL_VERSION`: a
  `2.x` sends `protocol_version` 2, and a robot drops a command that states another. A
  breaking wire change is a new MAJOR.
- **MINOR** is an additive schema change (a new field, message or enum value); **PATCH** is
  regenerated code or packaging with no schema change.
- Pin `asimov-protocol>=2.0,<3` and you get every compatible release of the wire you speak.

Pre-releases use PEP 440 spelling (`1.3.0rc1`) and install only with `pip install --pre`
or an explicit pin.

## Modules

| Module | What is in it |
|---|---|
| `asimov_common_pb2` | `ControlMode` and the other shared enums |
| `asimov_command_pb2` | `RobotCommand`: mode, policy velocity, joint setpoints |
| `asimov_state_pb2` | `RobotState`: mode, joints, IMU, alerts, battery, `protocol_version` |
| `asimov_diagnostics_pb2` | diagnostics frames |
| `edge_pb2` | the edge's controller-facing observation lane (`EdgeMessage`, `EdgeState`) |
| `edge_cloud_pb2`, `edge_eol_pb2` | edge to cloud, and end-of-line test |

## Source

Generated from the `.proto` files in
[menloresearch/asimov-protocol](https://github.com/menloresearch/asimov-protocol) by that
repository's toolchain; do not edit the installed modules. Higher-level Python clients:
[`menlo-sdk`](https://pypi.org/project/menlo-sdk/) drives the robot,
[`menlo-robot-sdk`](https://pypi.org/project/menlo-robot-sdk/) talks to the Robot Control Service.

MIT.
