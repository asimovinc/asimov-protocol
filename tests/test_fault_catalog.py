"""Installed Python package checks for the shared alert catalog."""

import json
from pathlib import Path
import unittest

from asimov_protocol import (
    ALERT_CATALOG,
    ALERT_COUNT,
    ALERTS_PER_SEVERITY,
    ERROR_FLAGS_FIRST_ALERT_BIT,
    ERROR_FLAGS_WORD_BITS,
    FAULT_DAMP_LATCHED_FLAG,
    KNOWN_ALERTS,
    KNOWN_ERROR_FLAGS_MASK,
    KNOWN_SAFETY_FAULTS,
    AlertId,
    AlertSeverity,
    decode_error_flags,
    get_alert_definition,
)


class FaultCatalogTests(unittest.TestCase):
    def test_catalog_covers_every_wire_slot_and_severity(self):
        self.assertEqual(ALERT_COUNT, 48)
        self.assertEqual(ALERTS_PER_SEVERITY, 16)
        self.assertEqual([alert.alert_id for alert in ALERT_CATALOG], list(range(48)))
        self.assertEqual(len(KNOWN_ALERTS), 36)
        self.assertEqual(get_alert_definition(0).severity, AlertSeverity.CRITICAL)
        self.assertEqual(get_alert_definition(16).severity, AlertSeverity.WARNING)
        self.assertEqual(get_alert_definition(32).severity, AlertSeverity.INFO)

    def test_symbolic_ids_cover_every_slot_once(self):
        self.assertEqual(AlertId.BMS_LOW_SOC, 27)
        self.assertEqual(AlertId.RESERVED_CRITICAL_6, 6)
        self.assertEqual([member.value for member in AlertId], list(range(48)))
        self.assertEqual(len(AlertId.__members__), 48)
        self.assertNotIn("ALERT_COUNT", AlertId.__members__)

    def test_reserved_and_unknown_alerts_are_distinct(self):
        reserved = get_alert_definition(6)

        self.assertTrue(reserved.reserved)
        self.assertEqual(reserved.identity, "reserved_critical_6")
        self.assertIsNone(get_alert_definition(48))
        self.assertIsNone(get_alert_definition(2**32 - 1))

    def test_catalog_constants_are_available_from_the_package_root(self):
        self.assertEqual(ERROR_FLAGS_WORD_BITS, 32)
        self.assertEqual(ERROR_FLAGS_FIRST_ALERT_BIT, 1)
        self.assertEqual(FAULT_DAMP_LATCHED_FLAG, 1)
        self.assertEqual(
            KNOWN_ERROR_FLAGS_MASK,
            FAULT_DAMP_LATCHED_FLAG |
            sum(fault.flag for fault in KNOWN_SAFETY_FAULTS),
        )

    def test_zero_is_not_latched(self):
        report = decode_error_flags(0)

        self.assertFalse(report.latched)
        self.assertFalse(report.latch_flag_set)
        self.assertEqual(report.faults, ())
        self.assertEqual(report.unknown_flags, 0)

    def test_known_fault_uses_stable_identity_and_operator_copy(self):
        report = decode_error_flags(
            1 | (1 << (ERROR_FLAGS_FIRST_ALERT_BIT + 7))
        )

        self.assertTrue(report.latched)
        self.assertTrue(report.latch_flag_set)
        self.assertEqual(report.faults[0].identity, "fall_detected")
        self.assertEqual(report.faults[0].operator_copy, "A fall was detected.")

    def test_combined_faults_are_sorted_by_bit(self):
        report = decode_error_flags(
            1 |
            (1 << (ERROR_FLAGS_FIRST_ALERT_BIT + 0)) |
            (1 << (ERROR_FLAGS_FIRST_ALERT_BIT + 4))
        )

        self.assertEqual(
            [fault.identity for fault in report.faults],
            ["motor_comm_loss", "watchdog_timeout"],
        )

    def test_critical_alert_boundary_and_reserved_bits_stay_visible(self):
        catalog = json.loads(
            (Path(__file__).parents[1] / "pkg/alerts/catalog.json").read_text()
        )
        self.assertEqual(
            catalog["error_flags_layout"],
            {"latch_bit": 0, "first_alert_bit": 1},
        )
        self.assertEqual(len(catalog["alerts"]["critical"]["alerts"]), 16)

        reserved_flags = sum(1 << bit for bit in range(17, 32))
        report = decode_error_flags(1 | (1 << 16) | reserved_flags)

        self.assertEqual(
            [fault.identity for fault in report.faults],
            [f"unknown_bit_{bit}" for bit in range(16, 32)],
        )
        self.assertEqual(report.unknown_flags, (1 << 16) | reserved_flags)
        self.assertTrue(all(not fault.known for fault in report.faults))

    def test_non_uint32_values_are_rejected(self):
        with self.assertRaises(TypeError):
            decode_error_flags(True)
        with self.assertRaises(ValueError):
            decode_error_flags(1 << 32)


if __name__ == "__main__":
    unittest.main()
