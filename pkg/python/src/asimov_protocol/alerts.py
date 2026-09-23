"""Resolve firmware alerts against the canonical Protocol catalog."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum

from ._alert_catalog import (
    ALERT_CATALOG_DATA,
    ALERT_COUNT,
    AlertId,
)
from .v1.asimov_diagnostics_pb2 import Alert


class AlertSeverity(IntEnum):
    """Wire values carried by ``Alert.severity``."""

    CRITICAL = 0
    WARNING = 1
    INFO = 2


@dataclass(frozen=True, slots=True)
class ResolvedAlert:
    """A protobuf alert normalized with Protocol-owned catalog metadata."""

    alert: Alert
    description: str


_ALERT_BY_ID = {entry["alert_id"]: entry for entry in ALERT_CATALOG_DATA}


def resolve_alert(alert: Alert) -> ResolvedAlert:
    """Return a copy of ``alert`` with canonical severity and description.

    Catalog IDs, including reserved slots, receive the severity and description
    defined by this Protocol version. Unknown IDs retain their reported severity
    and receive an explicit unrecognized-ID description.
    """
    if not isinstance(alert, Alert):
        raise TypeError("alert must be an asimov_protocol Alert")

    resolved = Alert()
    resolved.CopyFrom(alert)
    definition = _ALERT_BY_ID.get(alert.id)
    if definition is None:
        description = f"Unrecognized firmware alert ID {alert.id}."
    else:
        resolved.severity = definition["severity_value"]
        description = definition["description"]
    return ResolvedAlert(alert=resolved, description=description)


__all__ = [
    "ALERT_COUNT",
    "AlertId",
    "AlertSeverity",
    "ResolvedAlert",
    "resolve_alert",
]
