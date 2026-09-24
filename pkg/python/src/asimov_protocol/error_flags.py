"""Critical-only decoder for the sticky ``RobotState.error_flags`` word."""

from __future__ import annotations

from dataclasses import dataclass

from ._alert_catalog import (
    ALERT_CATALOG_DATA,
    ERROR_FLAGS_FIRST_ALERT_BIT,
    ERROR_FLAGS_WORD_BITS,
    FAULT_DAMP_LATCHED_FLAG,
)
from .alerts import AlertId, AlertSeverity


@dataclass(frozen=True, slots=True)
class SafetyFault:
    """One set safety-fault bit and its Protocol-owned description."""

    bit: int
    flag: int
    alert_id: AlertId | None
    description: str


@dataclass(frozen=True, slots=True)
class ErrorFlagsReport:
    """Deterministic interpretation of one uint32 firmware fault word."""

    value: int
    latched: bool
    faults: tuple[SafetyFault, ...]


_CRITICAL_BY_ALERT_ID = {
    entry["alert_id"]: entry
    for entry in ALERT_CATALOG_DATA
    if entry["severity_value"] == AlertSeverity.CRITICAL
}


def resolve_error_flags(value: int) -> ErrorFlagsReport:
    """Resolve a sticky firmware safety word into ordered fault descriptions."""
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError("error_flags must be an integer")
    if value < 0 or value >= 2 ** ERROR_FLAGS_WORD_BITS:
        raise ValueError("error_flags must fit in uint32")

    faults = []
    for bit in range(ERROR_FLAGS_WORD_BITS):
        flag = 2 ** bit
        if flag == FAULT_DAMP_LATCHED_FLAG or not value & flag:
            continue

        alert_id = bit - ERROR_FLAGS_FIRST_ALERT_BIT
        definition = _CRITICAL_BY_ALERT_ID.get(alert_id)
        faults.append(SafetyFault(
            bit=bit,
            flag=flag,
            alert_id=AlertId(alert_id) if definition is not None else None,
            description=(
                definition["description"]
                if definition is not None
                else f"Unrecognized firmware safety fault (bit {bit})."
            ),
        ))

    return ErrorFlagsReport(
        value=value,
        latched=bool(value & FAULT_DAMP_LATCHED_FLAG),
        faults=tuple(faults),
    )


__all__ = [
    "ErrorFlagsReport",
    "SafetyFault",
    "resolve_error_flags",
]
