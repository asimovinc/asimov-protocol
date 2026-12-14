"""Installed Python package checks for the alert catalog and its lookup functions."""

import unittest

import asimov_protocol
from asimov_protocol import (
    ALERT_COUNT,
    AlertDefinition,
    AlertId,
    AlertSeverity,
    get_alert_definition,
    part_bits,
)
from asimov_protocol import asimov_diagnostics_pb2, asimov_state_pb2

# A code has four digits: the subsystem, the group, and two for the alert in the group.
FIRST_CODE = 1000
LAST_CODE = 9999

# A code of a listed group (motors, thermal) that the catalog gives to no alert.
UNUSED_CODE = 1199
# Numbers that are not the code of an alert.
NUMBER_WITH_THREE_DIGITS = 999
NUMBER_WITH_FIVE_DIGITS = 10000
MOTOR_NAMES = ("L_Hip_Pitch", "L_Hip_Roll", "L_Hip_Yaw", "L_Knee")


class AlertCatalogTests(unittest.TestCase):
    def test_codes_have_four_digits_and_each_is_used_once(self):
        codes = [member.value for member in AlertId]
        self.assertEqual(len(codes), ALERT_COUNT)
        self.assertEqual(len(set(codes)), ALERT_COUNT)
        self.assertTrue(all(FIRST_CODE <= code <= LAST_CODE for code in codes))
        self.assertNotIn("COUNT", AlertId.__members__)

    def test_alerts_keep_their_codes(self):
        self.assertEqual(AlertId.MOTORS_NO_FEEDBACK, 1000)
        self.assertEqual(AlertId.MOTORS_LOST, 1001)
        self.assertEqual(AlertId.MOTOR_MISSING, 1005)
        self.assertEqual(AlertId.BMS_LOW_SOC, 4101)
        self.assertEqual(AlertId.FALL_DETECTED, 5000)

    def test_severities_order_the_most_serious_first(self):
        self.assertEqual(
            {member.name: member.value for member in AlertSeverity},
            {"CRITICAL": 0, "WARNING": 1, "INFO": 2},
        )

    def test_every_alert_has_a_complete_definition(self):
        for alert in AlertId:
            definition = get_alert_definition(alert)
            self.assertIsInstance(definition, AlertDefinition)
            self.assertEqual(definition.code, alert.value)
            self.assertEqual(definition.name, alert.name)
            self.assertIsInstance(definition.severity, AlertSeverity)
            self.assertTrue(definition.title.endswith("."), definition.title)
            self.assertTrue(definition.check.endswith("."), definition.check)

    def test_definition_gives_title_reasons_reading_and_check(self):
        overtemp = get_alert_definition(AlertId.MOTOR_OVERTEMP)
        self.assertEqual(overtemp.title, "A motor overheated.")
        self.assertEqual(overtemp.severity, AlertSeverity.CRITICAL)
        self.assertEqual(overtemp.parts, "motor")
        self.assertEqual(overtemp.reading.unit, "°C")
        self.assertEqual([reason.name for reason in overtemp.reasons], ["MEASURED", "REPORTED"])
        self.assertEqual(overtemp.why_text(1), "Its temperature is over the limit.")
        self.assertIn("cool down", overtemp.check)

    def test_why_text_is_none_for_a_value_the_alert_does_not_list(self):
        overtemp = get_alert_definition(AlertId.MOTOR_OVERTEMP)
        self.assertIsNone(overtemp.why_text(0))
        self.assertIsNone(overtemp.why_text(99))
        self.assertIsNone(get_alert_definition(AlertId.FALL_DETECTED).why_text(0))

    def test_an_alert_without_a_reading_says_so(self):
        self.assertIsNone(get_alert_definition(AlertId.MOTOR_OVERCURRENT).reading)

    def test_unknown_codes_have_no_definition(self):
        self.assertIsNone(get_alert_definition(UNUSED_CODE))
        self.assertIsNone(get_alert_definition(0))
        self.assertIsNone(get_alert_definition(NUMBER_WITH_THREE_DIGITS))
        self.assertIsNone(get_alert_definition(NUMBER_WITH_FIVE_DIGITS))
        self.assertIsNone(get_alert_definition(2 ** 32 - 1))

    def test_part_bits_lists_the_set_bits(self):
        self.assertEqual(part_bits(0), ())
        self.assertEqual(part_bits(0b1001), (0, 3))
        self.assertEqual(part_bits(2 ** 31), (31,))

    def test_motor_parts_take_their_names_from_the_caller(self):
        overtemp = get_alert_definition(AlertId.MOTOR_OVERTEMP)
        self.assertEqual(overtemp.part_labels(0b1001, MOTOR_NAMES), ("L_Hip_Pitch", "L_Knee"))

    def test_a_part_without_a_name_is_shown_by_kind_and_number(self):
        overtemp = get_alert_definition(AlertId.MOTOR_OVERTEMP)
        self.assertEqual(overtemp.part_labels(0b1001), ("motor 0", "motor 3"))
        self.assertEqual(overtemp.part_labels(1 << 7, MOTOR_NAMES), ("motor 7",))

    def test_thread_and_battery_parts_take_their_names_from_the_catalog(self):
        watchdog = get_alert_definition(AlertId.WATCHDOG_TIMEOUT)
        self.assertEqual(watchdog.part_labels(0b10, MOTOR_NAMES), ("policy",))
        protection = get_alert_definition(AlertId.BMS_PROTECTION)
        self.assertEqual(
            protection.part_labels((1 << 1) | (1 << 10)),
            ("cell undervoltage", "short circuit"),
        )
        self.assertEqual(protection.part_labels(1 << 15), ("battery protection 15",))

    def test_an_alert_about_the_whole_robot_names_no_parts(self):
        fall = get_alert_definition(AlertId.FALL_DETECTED)
        self.assertEqual(fall.parts, "robot")
        self.assertEqual(fall.part_labels(0), ())

    def test_values_that_are_not_uint32_are_rejected(self):
        with self.assertRaises(TypeError):
            get_alert_definition(object())
        with self.assertRaises(TypeError):
            get_alert_definition(True)
        with self.assertRaises(ValueError):
            get_alert_definition(2 ** 32)
        with self.assertRaises(ValueError):
            part_bits(-1)

    def test_public_catalog_surface_is_explicit(self):
        self.assertEqual(
            set(asimov_protocol.__all__),
            {
                "ALERT_COUNT",
                "PROTOCOL_VERSION",
                "AlertDefinition",
                "AlertId",
                "AlertReading",
                "AlertReason",
                "AlertSeverity",
                "get_alert_definition",
                "part_bits",
                "asimov_command_pb2",
                "asimov_common_pb2",
                "asimov_diagnostics_pb2",
                "asimov_state_pb2",
                "edge_pb2",
                "edge_cloud_pb2",
                "edge_eol_pb2",
                "nanopb_pb2",
            },
        )


class AlertWireTests(unittest.TestCase):
    """The messages that carry alerts: RobotState.alerts, stop and stopped."""

    def test_a_stopped_state_round_trips_with_its_cause(self):
        state = asimov_state_pb2.RobotState(stopped=True)
        cause = state.stop.causes.add(
            code=AlertId.MOTOR_OVERTEMP,
            parts=0b1000,
            why=1,
            reading=81.5,
            limit=80.0,
            reaction=asimov_diagnostics_pb2.ALERT_REACTION_STOP,
            raised_us=1_000_000,
            times=1,
        )
        state.stop.at_us = cause.raised_us
        state.alerts.add().CopyFrom(cause)

        back = asimov_state_pb2.RobotState()
        back.ParseFromString(state.SerializeToString())

        self.assertTrue(back.stopped)
        self.assertFalse(back.stop.commanded)
        self.assertEqual(back.stop.causes[0].code, AlertId.MOTOR_OVERTEMP)
        self.assertEqual(back.stop.causes[0].reaction, asimov_diagnostics_pb2.ALERT_REACTION_STOP)
        self.assertAlmostEqual(back.alerts[0].reading, 81.5)

    def test_a_reading_that_was_not_sent_is_absent_not_zero(self):
        condition = asimov_diagnostics_pb2.AlertCondition(code=AlertId.MOTOR_OVERCURRENT, parts=1)
        self.assertFalse(condition.HasField("reading"))
        self.assertFalse(condition.HasField("limit"))

        condition.reading = 0.0
        back = asimov_diagnostics_pb2.AlertCondition()
        back.ParseFromString(condition.SerializeToString())
        self.assertTrue(back.HasField("reading"))
        self.assertFalse(back.HasField("limit"))

    def test_an_alert_is_only_told_unless_the_firmware_says_stop(self):
        condition = asimov_diagnostics_pb2.AlertCondition(code=AlertId.BMS_LOW_SOC)
        self.assertEqual(condition.reaction, asimov_diagnostics_pb2.ALERT_REACTION_TELL)


if __name__ == "__main__":
    unittest.main()
