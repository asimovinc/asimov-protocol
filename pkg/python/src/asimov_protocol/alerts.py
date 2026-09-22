"""Canonical identities and operator copy for firmware alerts."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum

from ._alert_catalog import (
    ALERT_CATALOG_DATA,
    ALERT_COUNT,
    ALERTS_PER_SEVERITY,
    AlertId,
)


class AlertSeverity(IntEnum):
    """Wire values carried by ``Alert.severity``."""

    CRITICAL = 0
    WARNING = 1
    INFO = 2


@dataclass(frozen=True, slots=True)
class AlertDefinition:
    """One reserved or assigned slot in the shared 48-slot alert vocabulary."""

    alert_id: int
    enum_name: str
    identity: str
    severity: AlertSeverity
    operator_copy: str
    reserved: bool


ALERT_CATALOG = tuple(
    AlertDefinition(
        alert_id=entry["alert_id"],
        enum_name=entry["enum_name"],
        identity=entry["identity"],
        severity=AlertSeverity(entry["severity_value"]),
        operator_copy=entry["operator_copy"],
        reserved=entry["reserved"],
    )
    for entry in ALERT_CATALOG_DATA
)
KNOWN_ALERTS = tuple(alert for alert in ALERT_CATALOG if not alert.reserved)
_ALERT_BY_ID = {alert.alert_id: alert for alert in ALERT_CATALOG}


def get_alert_definition(alert_id: int) -> AlertDefinition | None:
    """Return the shared definition for an alert ID, or ``None`` if unknown."""
    if isinstance(alert_id, bool) or not isinstance(alert_id, int):
        raise TypeError("alert_id must be an integer")
    if alert_id < 0 or alert_id >= 2**32:
        raise ValueError("alert_id must fit in uint32")
    return _ALERT_BY_ID.get(alert_id)


__all__ = [
    "ALERT_CATALOG",
    "ALERT_COUNT",
    "ALERTS_PER_SEVERITY",
    "AlertDefinition",
    "AlertId",
    "AlertSeverity",
    "KNOWN_ALERTS",
    "get_alert_definition",
]
