"""Installed Python package checks for the shared safety-fault catalog."""

import json
from pathlib import Path
import unittest

from asimov_protocol import decode_error_flags


class FaultCatalogTests(unittest.TestCase):
    def test_zero_is_not_latched(self):
        report = decode_error_flags(0)

        self.assertFalse(report.latched)
        self.assertFalse(report.latch_flag_set)
        self.assertEqual(report.faults, ())
        self.assertEqual(report.unknown_flags, 0)

    def test_known_fault_uses_stable_identity_and_operator_copy(self):
        report = decode_error_flags(1 | (1 << (1 + 7)))

        self.assertTrue(report.latched)
        self.assertTrue(report.latch_flag_set)
        self.assertEqual(report.faults[0].identity, "fall_detected")
        self.assertEqual(report.faults[0].operator_copy, "A fall was detected.")

    def test_combined_faults_are_sorted_by_bit(self):
        report = decode_error_flags(1 | (1 << (1 + 0)) | (1 << (1 + 4)))

        self.assertEqual(
            [fault.identity for fault in report.faults],
            ["motor_comm_loss", "watchdog_timeout"],
        )

    def test_critical_alert_boundary_and_reserved_bits_stay_visible(self):
        catalog = json.loads(
            (Path(__file__).parents[1] / "pkg/faults/catalog.json").read_text()
        )
        self.assertEqual(catalog["critical_alert_slots"], 16)
        self.assertEqual(catalog["alert_shift"] + 15, 16)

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
