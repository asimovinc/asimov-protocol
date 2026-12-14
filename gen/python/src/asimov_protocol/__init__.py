"""Asimov robot protocol buffers (generated package).

Usage:
    from asimov_protocol import PROTOCOL_VERSION, asimov_command_pb2, asimov_common_pb2

    cmd = asimov_command_pb2.RobotCommand(protocol_version=PROTOCOL_VERSION)
    cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE

``PROTOCOL_VERSION`` is the wire version every RobotCommand and RobotState carries: a robot
drops a command that states another.
"""

from ._protocol_version import PROTOCOL_VERSION
from .alerts import (
    ALERT_COUNT,
    AlertDefinition,
    AlertId,
    AlertReading,
    AlertReason,
    AlertSeverity,
    get_alert_definition,
    part_bits,
)

__version__ = "1.3.0rc4"
__all__ = [
    "ALERT_COUNT",
    "PROTOCOL_VERSION",
    "AlertDefinition",
    "AlertId",
    "AlertReading",
    "AlertReason",
    "AlertSeverity",
    "get_alert_definition",
    "part_bits",
]

# Protobuf module re-exports (generated).
from . import asimov_command_pb2
from . import asimov_common_pb2
from . import asimov_diagnostics_pb2
from . import asimov_state_pb2
from . import edge_cloud_pb2
from . import edge_eol_pb2
from . import edge_pb2
from . import nanopb_pb2

__all__ += [
    "asimov_command_pb2",
    "asimov_common_pb2",
    "asimov_diagnostics_pb2",
    "asimov_state_pb2",
    "edge_cloud_pb2",
    "edge_eol_pb2",
    "edge_pb2",
    "nanopb_pb2",
]
