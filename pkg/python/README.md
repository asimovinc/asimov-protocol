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

Use the generated symbolic IDs when producing known alerts, and keep catalog
lookup tolerant when reading uint32 IDs from the wire:

```python
from asimov_protocol import AlertId, get_alert_definition

assert AlertId.BMS_LOW_SOC == 27

definition = get_alert_definition(robot_state.active_alerts[0].id)
if definition is not None:
    print(definition.severity.name, definition.operator_copy)
```

Decode the firmware's critical-only sticky safety-fault word separately:

```python
from asimov_protocol import decode_error_flags

report = decode_error_flags(robot_state.error_flags)
for fault in report.faults:
    print(fault.identity, fault.operator_copy)
```

Ships `.pyi` stubs + `py.typed` (mypy/pyright work out of the box). The
`protobuf` dependency floor tracks the generator version pinned in
`buf.gen.yaml` (repo root) — bump both together.
