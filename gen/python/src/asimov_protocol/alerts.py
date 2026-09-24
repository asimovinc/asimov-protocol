"""Look up firmware alert descriptions in the canonical Protocol catalog."""

from __future__ import annotations

from enum import IntEnum

from ._alert_catalog import (
    ALERT_CATALOG_DATA,
    ALERT_COUNT,
    AlertId,
)
class AlertSeverity(IntEnum):
    """Wire values carried by ``Alert.severity``."""

    CRITICAL = 0
    WARNING = 1
    INFO = 2


_ALERT_BY_ID = {entry["alert_id"]: entry for entry in ALERT_CATALOG_DATA}
_UNKNOWN_ALERT_DESCRIPTION = "Unrecognized firmware alert ID."


def get_alert_definition(alert_id: AlertId) -> str:
    """Return the description for one alert ID.

    ``AlertId`` keeps normal callers on the generated catalog vocabulary.
    Unknown uint32 values received from newer Firmware still receive an
    explicit generic description when a wire boundary casts them to this
    type. The lookup does not copy or rewrite a protobuf ``Alert``.
    """
    if isinstance(alert_id, bool) or not isinstance(alert_id, int):
        raise TypeError("alert_id must be an integer")
    if alert_id < 0 or alert_id >= 2 ** 32:
        raise ValueError("alert_id must fit in uint32")

    definition = _ALERT_BY_ID.get(alert_id)
    return (
        definition["description"]
        if definition is not None
        else _UNKNOWN_ALERT_DESCRIPTION
    )


__all__ = [
    "ALERT_COUNT",
    "AlertId",
    "AlertSeverity",
    "get_alert_definition",
]
