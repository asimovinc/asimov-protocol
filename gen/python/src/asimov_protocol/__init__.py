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
    get_alert_definition,
)
from .error_flags import (
    ErrorReport,
    SafetyFault,
    get_error_report,
)

__version__ = "1.3.0rc4"
__all__ = [
    "ALERT_COUNT",
    "AlertId",
    "AlertSeverity",
    "ErrorReport",
    "SafetyFault",
    "get_alert_definition",
    "get_error_report",
    "v1",
]
