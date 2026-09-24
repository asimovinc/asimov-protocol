"""Installed Python package checks for the shared alert resolvers."""

import unittest

import asimov_protocol
from asimov_protocol import (
    ALERT_COUNT,
    AlertId,
    AlertSeverity,
    resolve_alert,
    resolve_error_flags,
)
from asimov_protocol.v1.asimov_diagnostics_pb2 import Alert


class FaultCatalogTests(unittest.TestCase):
    def test_symbolic_ids_cover_every_slot_once(self):
        self.assertEqual(ALERT_COUNT, 48)
        self.assertEqual(AlertId.BMS_LOW_SOC, 27)
        self.assertEqual(AlertId.RESERVED_CRITICAL_6, 6)
        self.assertEqual([member.value for member in AlertId], list(range(48)))
        self.assertEqual(len(AlertId.__members__), 48)
        self.assertNotIn("ALERT_COUNT", AlertId.__members__)

    def test_resolve_alert_canonicalizes_a_copy(self):
        alert = Alert(id=27, severity=99, value=19, threshold=20, source_id=3)
        resolved = resolve_alert(alert)

        self.assertIsNot(resolved.alert, alert)
        self.assertEqual(alert.severity, 99)
        self.assertEqual(resolved.alert.severity, AlertSeverity.WARNING)
        self.assertEqual(resolved.alert.value, 19)
        self.assertEqual(resolved.alert.threshold, 20)
        self.assertEqual(resolved.alert.source_id, 3)
        self.assertEqual(resolved.description, "Battery state of charge is low.")

    def test_reserved_and_unknown_alerts_are_distinct(self):
        reserved = resolve_alert(Alert(id=6, severity=7))
        unknown = resolve_alert(Alert(id=48, severity=7))

        self.assertEqual(reserved.alert.severity, AlertSeverity.CRITICAL)
        self.assertEqual(reserved.description, "Reserved critical alert slot 6.")
        self.assertEqual(unknown.alert.severity, 7)
        self.assertEqual(unknown.description, "Unrecognized firmware alert ID 48.")

    def test_old_catalog_surface_is_not_public(self):
        for name in (
            "ALERT_CATALOG",
            "KNOWN_ALERTS",
            "AlertDefinition",
            "get_alert_definition",
            "get_alert_severity",
        ):
            self.assertFalse(hasattr(asimov_protocol, name), name)

    def test_zero_is_not_latched(self):
        report = resolve_error_flags(0)
        self.assertFalse(report.latched)
        self.assertEqual(report.faults, ())

    def test_latched_tracks_only_the_damp_latch_bit(self):
        clear = resolve_error_flags(0)
        latch_only = resolve_error_flags(1)
        fault_only = resolve_error_flags(2)
        latch_and_fault = resolve_error_flags(3)

        self.assertFalse(clear.latched)
        self.assertTrue(latch_only.latched)
        self.assertFalse(fault_only.latched)
        self.assertTrue(latch_and_fault.latched)
        self.assertEqual(latch_only.faults, ())
        self.assertEqual(fault_only.faults, latch_and_fault.faults)

    def test_catalog_fault_uses_alert_id_and_description(self):
        report = resolve_error_flags(1 | (1 << (1 + 7)))

        self.assertTrue(report.latched)
        self.assertEqual(report.faults[0].alert_id, AlertId.FALL_DETECTED)
        self.assertEqual(report.faults[0].description, "A fall was detected.")

    def test_combined_faults_are_sorted_by_bit(self):
        report = resolve_error_flags(1 | (1 << (1 + 0)) | (1 << (1 + 4)))
        self.assertEqual(
            [fault.alert_id for fault in report.faults],
            [AlertId.MOTOR_COMM_LOSS, AlertId.WATCHDOG_TIMEOUT],
        )

    def test_reserved_and_future_fault_bits_stay_visible(self):
        report = resolve_error_flags(1 | (1 << (1 + 6)) | (1 << 17))

        self.assertEqual(report.faults[0].alert_id, AlertId.RESERVED_CRITICAL_6)
        self.assertEqual(report.faults[0].description, "Reserved critical alert slot 6.")
        self.assertIsNone(report.faults[1].alert_id)
        self.assertEqual(
            report.faults[1].description,
            "Unrecognized firmware safety fault (bit 17).",
        )

    def test_non_uint32_values_are_rejected(self):
        with self.assertRaises(TypeError):
            resolve_error_flags(True)
        with self.assertRaises(ValueError):
            resolve_error_flags(1 << 32)
        with self.assertRaises(TypeError):
            resolve_alert(object())


if __name__ == "__main__":
    unittest.main()
