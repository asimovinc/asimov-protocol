"""Installed Python package checks for the shared alert resolvers."""

import unittest

import asimov_protocol
from asimov_protocol import (
    ALERT_COUNT,
    AlertId,
    AlertSeverity,
    ErrorReport,
    get_alert_definition,
    get_error_report,
)


class FaultCatalogTests(unittest.TestCase):
    def test_symbolic_ids_cover_every_slot_once(self):
        self.assertEqual(ALERT_COUNT, 48)
        self.assertEqual(AlertId.BMS_LOW_SOC, 27)
        self.assertEqual(AlertId.RESERVED_CRITICAL_15, 15)
        self.assertEqual([member.value for member in AlertId], list(range(48)))
        self.assertEqual(len(AlertId.__members__), 48)
        self.assertNotIn("COUNT", AlertId.__members__)

    def test_generated_severities_match_the_wire_contract(self):
        self.assertEqual(
            {member.name: member.value for member in AlertSeverity},
            {"CRITICAL": 0, "WARNING": 1, "INFO": 2},
        )

    def test_get_alert_definition_returns_description(self):
        self.assertEqual(
            get_alert_definition(AlertId.BMS_LOW_SOC),
            "Battery state of charge is low.",
        )

    def test_reserved_and_unknown_alerts_are_distinct(self):
        self.assertEqual(
            get_alert_definition(AlertId.RESERVED_WARNING_30),
            "Reserved warning alert slot 30.",
        )
        self.assertEqual(
            get_alert_definition(ALERT_COUNT),
            "Unrecognized firmware alert ID.",
        )

    def test_public_catalog_surface_is_explicit(self):
        self.assertEqual(
            set(asimov_protocol.__all__),
            {
                "ALERT_COUNT",
                "AlertId",
                "AlertSeverity",
                "ErrorReport",
                "SafetyFault",
                "get_alert_definition",
                "get_error_report",
                "v1",
            },
        )

    def test_zero_is_not_latched(self):
        report = get_error_report(0)
        self.assertIsInstance(report, ErrorReport)
        self.assertFalse(report.latched)
        self.assertEqual(report.faults, ())

    def test_latched_tracks_only_the_damp_latch_bit(self):
        clear = get_error_report(0)
        latch_only = get_error_report(1)
        fault_only = get_error_report(2)
        latch_and_fault = get_error_report(3)

        self.assertFalse(clear.latched)
        self.assertTrue(latch_only.latched)
        self.assertFalse(fault_only.latched)
        self.assertTrue(latch_and_fault.latched)
        self.assertEqual(latch_only.faults, ())
        self.assertEqual(fault_only.faults, latch_and_fault.faults)

    def test_catalog_fault_uses_alert_id_and_description(self):
        report = get_error_report(1 | (1 << (1 + 7)))

        self.assertTrue(report.latched)
        self.assertEqual(report.faults[0].alert_id, AlertId.FALL_DETECTED)
        self.assertEqual(report.faults[0].description, "A fall was detected.")

    def test_combined_faults_are_sorted_by_bit(self):
        report = get_error_report(1 | (1 << (1 + 0)) | (1 << (1 + 4)))
        self.assertEqual(
            [fault.alert_id for fault in report.faults],
            [AlertId.MOTOR_COMM_LOSS, AlertId.WATCHDOG_TIMEOUT],
        )

    def test_reserved_and_future_fault_bits_stay_visible(self):
        report = get_error_report(1 | (1 << (1 + 15)) | (1 << 17))

        self.assertEqual(report.faults[0].alert_id, AlertId.RESERVED_CRITICAL_15)
        self.assertEqual(report.faults[0].description, "Reserved critical alert slot 15.")
        self.assertIsNone(report.faults[1].alert_id)
        self.assertEqual(
            report.faults[1].description,
            "Unrecognized firmware safety fault (bit 17).",
        )

    def test_full_uint32_word_includes_bit_31(self):
        report = get_error_report((1 << 32) - 1)

        self.assertTrue(report.latched)
        self.assertEqual(len(report.faults), 31)
        self.assertEqual(report.faults[-1].bit, 31)

    def test_non_uint32_values_are_rejected(self):
        with self.assertRaises(TypeError):
            get_error_report(True)
        with self.assertRaises(ValueError):
            get_error_report(1 << 32)
        with self.assertRaises(TypeError):
            get_alert_definition(object())
        with self.assertRaises(ValueError):
            get_alert_definition(1 << 32)


if __name__ == "__main__":
    unittest.main()
