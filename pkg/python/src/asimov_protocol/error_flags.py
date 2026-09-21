"""Critical-only decoder for the sticky ``RobotState.error_flags`` word."""

from __future__ import annotations

from dataclasses import dataclass

from ._alert_catalog import (
    ERROR_FLAGS_FIRST_ALERT_BIT,
    ERROR_FLAGS_WORD_BITS,
    FAULT_DAMP_LATCHED_FLAG,
)
from .alerts import ALERT_CATALOG, AlertSeverity


@dataclass(frozen=True, slots=True)
class SafetyFault:
    """One decoded fault bit, with machine identity separate from display copy."""

    bit: int
    flag: int
    identity: str
    operator_copy: str
    alert_id: int | None
    known: bool


@dataclass(frozen=True, slots=True)
class ErrorFlagsReport:
    """Deterministic interpretation of one uint32 firmware fault word."""

    value: int
    latched: bool
    latch_flag_set: bool
    faults: tuple[SafetyFault, ...]
    unknown_flags: int


KNOWN_SAFETY_FAULTS = tuple(
    SafetyFault(
        bit=ERROR_FLAGS_FIRST_ALERT_BIT + alert.alert_id,
        flag=2 ** (ERROR_FLAGS_FIRST_ALERT_BIT + alert.alert_id),
        identity=alert.identity,
        operator_copy=alert.operator_copy,
        alert_id=alert.alert_id,
        known=True,
    )
    for alert in ALERT_CATALOG
    if alert.severity is AlertSeverity.CRITICAL and not alert.reserved
)
_KNOWN_FAULT_BY_FLAG = {fault.flag: fault for fault in KNOWN_SAFETY_FAULTS}
KNOWN_ERROR_FLAGS_MASK = FAULT_DAMP_LATCHED_FLAG | sum(
    fault.flag for fault in KNOWN_SAFETY_FAULTS
)


def decode_error_flags(value: int) -> ErrorFlagsReport:
    """Decode the sticky firmware safety latch without guessing future bits.

    Any nonzero value is latched, matching the RobotState contract. Known causes
    use stable catalog identities. Reserved and future bits remain individually
    visible as ``unknown_bit_N`` entries in ascending bit order.
    """
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError("error_flags must be an integer")
    if value < 0 or value >= 2 ** ERROR_FLAGS_WORD_BITS:
        raise ValueError("error_flags must fit in uint32")

    unknown_flags = value & ~KNOWN_ERROR_FLAGS_MASK
    faults = []
    for bit in range(ERROR_FLAGS_WORD_BITS):
        flag = 2 ** bit
        if flag == FAULT_DAMP_LATCHED_FLAG or not value & flag:
            continue

        known_fault = _KNOWN_FAULT_BY_FLAG.get(flag)
        if known_fault is not None:
            faults.append(known_fault)
            continue

        faults.append(SafetyFault(
            bit=bit,
            flag=flag,
            identity=f"unknown_bit_{bit}",
            operator_copy=f"Unrecognized firmware safety fault (bit {bit}).",
            alert_id=None,
            known=False,
        ))

    return ErrorFlagsReport(
        value=value,
        latched=value != 0,
        latch_flag_set=bool(value & FAULT_DAMP_LATCHED_FLAG),
        faults=tuple(faults),
        unknown_flags=unknown_flags,
    )


__all__ = [
    "ERROR_FLAGS_FIRST_ALERT_BIT",
    "ERROR_FLAGS_WORD_BITS",
    "ErrorFlagsReport",
    "FAULT_DAMP_LATCHED_FLAG",
    "KNOWN_ERROR_FLAGS_MASK",
    "KNOWN_SAFETY_FAULTS",
    "SafetyFault",
    "decode_error_flags",
]
