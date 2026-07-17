# asimov-protocol (Python)

Generated protobuf package for the Asimov robot protocol. **Do not hand-edit**
`src/asimov_protocol/v1/` — it is produced by `../scripts/generate.sh` and CI
rejects drift.

```bash
uv add "asimov-protocol @ git+ssh://git@github.com/menloresearch/asimov-protocol@v1.0.0#subdirectory=python"
```

```python
from asimov_protocol.v1 import asimov_command_pb2, asimov_common_pb2

cmd = asimov_command_pb2.RobotCommand()
cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
```

Ships `.pyi` stubs + `py.typed` (mypy/pyright work out of the box). The
`protobuf` dependency floor tracks the generator version pinned in
`../buf.gen.yaml` — bump both together.
