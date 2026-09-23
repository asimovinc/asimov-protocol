# asimov-protocol (Python)

Generated protobuf package for the Asimov robot protocol. **Do not hand-edit**
the installed package's `v1/` modules — they are produced by `scripts/generate.sh`
(repo root) into `gen/python/`, and CI rejects drift. Curated edits go in `pkg/python/`.

```bash
uv add asimov-protocol            # from PyPI (releases are the v* tags)
# or straight from a tag / unreleased commit:
uv add "asimov-protocol @ git+https://github.com/menloresearch/asimov-protocol@v1.2.1rc1#subdirectory=gen/python"
```

```python
from asimov_protocol.v1 import asimov_command_pb2, asimov_common_pb2

cmd = asimov_command_pb2.RobotCommand()
cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
```

Ships `.pyi` stubs + `py.typed` (mypy/pyright work out of the box). The
`protobuf` dependency floor tracks the generator version pinned in
`buf.gen.yaml` (repo root) — bump both together.
