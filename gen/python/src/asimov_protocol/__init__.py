"""Asimov robot protocol buffers (generated package).

Usage:
    from asimov_protocol.v1 import asimov_command_pb2, asimov_common_pb2

    cmd = asimov_command_pb2.RobotCommand()
    cmd.mode = asimov_common_pb2.CONTROL_MODE_MOVE
"""

from . import v1
from .alerts import (
    ALERT_COUNT,
    AlertId,
    AlertSeverity,
    ResolvedAlert,
    resolve_alert,
)
from .error_flags import (
    ErrorFlagsReport,
    SafetyFault,
    resolve_error_flags,
)

__version__ = "1.2.1rc2"
__all__ = [
    "ALERT_COUNT",
    "AlertId",
    "AlertSeverity",
    "ErrorFlagsReport",
    "ResolvedAlert",
    "SafetyFault",
    "resolve_alert",
    "resolve_error_flags",
    "v1",
]
