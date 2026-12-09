"""Asimov robot protocol buffers (generated package).

Usage:
    from asimov_protocol.v1 import asimov_command_pb2, asimov_common_pb2

    cmd = asimov_command_pb2.RobotCommand()
    cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
"""

from . import v1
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
    "AlertDefinition",
    "AlertId",
    "AlertReading",
    "AlertReason",
    "AlertSeverity",
    "get_alert_definition",
    "part_bits",
    "v1",
]
