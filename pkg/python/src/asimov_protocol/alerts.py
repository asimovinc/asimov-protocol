"""Look up alerts in the catalog: what an alert means and how to show it.

An ``AlertCondition`` on the wire carries numbers only: the alert's ``code``, the
affected ``parts`` as bits, a ``why`` and a ``reading``. The catalog gives them
their meaning::

    definition = get_alert_definition(condition.code)
    if definition is not None:
        definition.title                                   # "A motor overheated."
        definition.part_labels(condition.parts, joint_names)   # ("L_Knee", "R_Knee")
        definition.why_text(condition.why)                 # "Its temperature is over the limit."
        definition.reading                                 # unit "°C", of "temperature of ..."
        definition.check                                   # what the user can do
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Sequence

from ._alert_catalog import (
    ALERT_CATALOG_DATA,
    ALERT_COUNT,
    PART_KIND_DATA,
    AlertId,
    AlertSeverity,
)

# ``AlertCondition.parts`` is a uint32: one bit per part.
PARTS_FIELD_BITS = 32
_UINT32_LIMIT = 2 ** 32

# The names the catalog itself gives to the parts of a kind (firmware threads,
# battery protections). Empty for a kind whose names depend on the robot.
_PART_NAMES_BY_KIND = {kind["name"]: tuple(kind["names"]) for kind in PART_KIND_DATA}


def _require_uint32(value: object, what: str) -> None:
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(f"{what} must be an integer")
    if value < 0 or value >= _UINT32_LIMIT:
        raise ValueError(f"{what} must fit in uint32")


def part_bits(parts: int) -> tuple[int, ...]:
    """The numbers of the bits set in ``AlertCondition.parts``, lowest first."""
    _require_uint32(parts, "parts")
    return tuple(bit for bit in range(PARTS_FIELD_BITS) if parts & (1 << bit))


@dataclass(frozen=True)
class AlertReason:
    """One reason an alert can give in ``AlertCondition.why``."""

    value: int
    name: str
    text: str


@dataclass(frozen=True)
class AlertReading:
    """What ``AlertCondition.reading`` and ``limit`` measure for an alert."""

    unit: str
    of: str


@dataclass(frozen=True)
class AlertDefinition:
    """What the catalog says about one alert."""

    code: int
    name: str
    severity: AlertSeverity
    parts: str  # the kind of part the bits of ``AlertCondition.parts`` name
    title: str
    reasons: tuple[AlertReason, ...]
    reading: AlertReading | None
    check: str

    def why_text(self, why: int) -> str | None:
        """The sentence for one value of ``AlertCondition.why``.

        None when the alert does not list that value: 0 for an alert that has
        only one reason, or a value from a newer catalog.
        """
        for reason in self.reasons:
            if reason.value == why:
                return reason.text
        return None

    def part_labels(self, parts: int, names: Sequence[str] | None = None) -> tuple[str, ...]:
        """Name the parts whose bits are set in ``AlertCondition.parts``.

        The catalog names the parts of some kinds itself (firmware threads,
        battery protections). The names of motors, joints and buses depend on
        the robot: pass them in ``names``, indexed by bit. A part without a name
        is shown as its kind and number ("motor 7").
        """
        known_names = _PART_NAMES_BY_KIND.get(self.parts) or tuple(names or ())
        kind_label = self.parts.replace("_", " ")
        return tuple(
            known_names[bit] if bit < len(known_names) else f"{kind_label} {bit}"
            for bit in part_bits(parts)
        )


def _definition_from_row(row: dict) -> AlertDefinition:
    reading = row["reading"]
    return AlertDefinition(
        code=row["code"],
        name=row["name"],
        severity=AlertSeverity[row["severity"].upper()],
        parts=row["parts"],
        title=row["title"],
        reasons=tuple(AlertReason(**reason) for reason in row["why"]),
        reading=AlertReading(**reading) if reading is not None else None,
        check=row["check"],
    )


_DEFINITION_BY_CODE = {row["code"]: _definition_from_row(row) for row in ALERT_CATALOG_DATA}


def get_alert_definition(code: int) -> AlertDefinition | None:
    """The catalog's entry for an alert code, or None for a code it does not have.

    A newer firmware can send a code this catalog does not know yet. Show such
    an alert by its number; do not drop it.
    """
    _require_uint32(code, "code")
    return _DEFINITION_BY_CODE.get(code)


__all__ = [
    "ALERT_COUNT",
    "PARTS_FIELD_BITS",
    "AlertDefinition",
    "AlertId",
    "AlertReading",
    "AlertReason",
    "AlertSeverity",
    "get_alert_definition",
    "part_bits",
]
