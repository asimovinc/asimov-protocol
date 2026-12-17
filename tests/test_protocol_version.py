"""The wire version: one number (PROTOCOL_VERSION), generated into the package, carried at
fields that never move; and the breaking-change rules CI picks from it (scripts/breaking-rules.sh)."""

import pathlib
import shutil
import subprocess
import tempfile
import unittest

from google.protobuf.descriptor import FieldDescriptor

import asimov_protocol
from asimov_protocol import asimov_command_pb2, asimov_common_pb2, asimov_state_pb2

PROTOCOL_DIR = pathlib.Path(__file__).resolve().parents[1]


def declared_version() -> int:
    lines = (PROTOCOL_DIR / "PROTOCOL_VERSION").read_text().splitlines()
    (number,) = [line.split("#", 1)[0].strip() for line in lines if line.split("#", 1)[0].strip()]
    return int(number)


class ProtocolVersionTests(unittest.TestCase):
    def test_the_package_carries_the_declared_version(self):
        self.assertEqual(asimov_protocol.PROTOCOL_VERSION, declared_version())

    def test_the_version_fields_never_move(self):
        # A reader of any version must find the number where every other version put it.
        for message, number in ((asimov_command_pb2.RobotCommand, 8), (asimov_state_pb2.RobotState, 24)):
            field = message.DESCRIPTOR.fields_by_name["protocol_version"]
            with self.subTest(message=message.DESCRIPTOR.name):
                self.assertEqual(field.number, number)
                self.assertEqual(field.type, FieldDescriptor.TYPE_UINT32)
                self.assertIsNone(field.containing_oneof)

    def test_direct_joint_control_uses_new_field(self):
        # A MOVE command with field 13: one joint at 1 rad with kp=2 and kd=3.
        packet = bytes.fromhex("08 02 10 01 6a 12 0a 04 0000803f 12 04 00000040 1a 04 00004040")
        cmd = asimov_command_pb2.RobotCommand.FromString(packet)
        self.assertEqual(cmd.mode, asimov_common_pb2.CONTROL_MODE_MOVE)
        self.assertEqual(cmd.command_control, asimov_common_pb2.COMMAND_CONTROL_DIRECT_JOINT_CONTROL)
        self.assertEqual(cmd.WhichOneof("command_data"), "direct_joint_control")
        self.assertIsInstance(cmd.direct_joint_control, asimov_command_pb2.DirectJointControl)
        self.assertEqual(list(cmd.direct_joint_control.positions), [1.0])
        self.assertEqual(list(cmd.direct_joint_control.kp), [2.0])
        self.assertEqual(list(cmd.direct_joint_control.kd), [3.0])
        self.assertEqual(cmd.SerializeToString(), packet)

    def test_retired_field_five_is_not_a_direct_joint_control_payload(self):
        packet = bytes.fromhex("08 02 10 01 2a 12 0a 04 0000803f 12 04 00000040 1a 04 00004040")
        cmd = asimov_command_pb2.RobotCommand.FromString(packet)
        self.assertEqual(cmd.command_control, asimov_common_pb2.COMMAND_CONTROL_DIRECT_JOINT_CONTROL)
        self.assertIsNone(cmd.WhichOneof("command_data"))


class BreakingRulesTests(unittest.TestCase):
    def rules(self, protocol_version: str, released: str, *, tags: list[str] | None = None,
              prefix: str = "v") -> subprocess.CompletedProcess:
        """Run scripts/breaking-rules.sh on a tree whose PROTOCOL_VERSION holds protocol_version:
        with <released>, or with `--tags <prefix>` and these tag names on stdin."""
        with tempfile.TemporaryDirectory() as tmp:
            tree = pathlib.Path(tmp)
            (tree / "scripts").mkdir()
            shutil.copy(PROTOCOL_DIR / "scripts" / "breaking-rules.sh", tree / "scripts")
            (tree / "PROTOCOL_VERSION").write_text(f"# The wire version.\n{protocol_version}\n")
            args = [released] if tags is None else ["--tags", prefix]
            return subprocess.run(
                ["bash", str(tree / "scripts" / "breaking-rules.sh"), *args],
                input="".join(f"{t}\n" for t in tags or []),
                capture_output=True,
                text=True,
                check=False,
            )

    def assert_rules_from_tags(self, protocol_version: str, tags: list[str], expected: str,
                               released: str, prefix: str = "v") -> None:
        """--tags gives `expected` and names `released` as the last release it compared with."""
        result = self.rules(protocol_version, "", tags=tags, prefix=prefix)
        self.assertEqual((result.returncode, result.stdout), (0, f"{expected}\n"), result.stderr)
        self.assertIn(f"({released})" if released else "no release to compare with", result.stderr)

    def assert_rules(self, protocol_version: str, released: str, expected: str) -> None:
        result = self.rules(protocol_version, released)
        self.assertEqual((result.returncode, result.stdout), (0, f"{expected}\n"), result.stderr)

    def assert_refused(self, protocol_version: str, released: str, reason: str) -> None:
        result = self.rules(protocol_version, released)
        self.assertNotEqual(result.returncode, 0, result.stdout)
        self.assertIn(reason, result.stderr)

    def test_the_released_wire_keeps_every_field(self):
        self.assert_rules("1", "1.3.0rc4", "FILE")
        self.assert_rules("2", "2.0.0", "FILE")

    def test_a_release_candidate_freezes_its_wire(self):
        """RELEASING.md: the first protocol/v2.* tag, a candidate included, ends the WIRE window."""
        self.assert_rules("2", "2.0.0rc1", "FILE")

    def test_with_nothing_released_every_field_is_kept(self):
        self.assert_rules("1", "", "FILE")

    def test_the_next_wire_may_drop_fields_whose_numbers_it_reserves(self):
        self.assert_rules("2", "1.3.0rc4", "WIRE")
        self.assert_rules("3", "2.1.0", "WIRE")

    def test_the_version_rises_by_one_per_release(self):
        self.assert_refused("3", "1.3.0rc4", "rises by one per release")

    def test_the_version_never_goes_down(self):
        self.assert_refused("1", "2.0.0rc1", "never goes down")

    def test_the_file_holds_one_positive_integer(self):
        for content in ("two", "0", "2\n3", ""):
            with self.subTest(content=content):
                self.assert_refused(content, "1.3.0", "one positive integer")

    def test_a_release_must_be_a_version(self):
        self.assert_refused("2", "main", "not a release version")

    # --tags: the last release picked from tag names, as robot's protocol-check.sh (protocol/v*)
    # and the mirror's ci.yml (v*) call it. RELEASING.md: an alpha publishes the next wire for
    # testing and freezes nothing; a beta or a candidate freezes it.
    def test_an_alpha_freezes_nothing(self):
        self.assert_rules_from_tags("2", ["v2.0.0a2", "v2.0.0a1", "v1.3.0rc4"], "WIRE", "1.3.0rc4")

    def test_a_candidate_after_an_alpha_freezes_the_wire(self):
        self.assert_rules_from_tags("2", ["v2.0.0a1", "v1.3.0rc4", "v2.0.0rc1"], "FILE", "2.0.0rc1")

    def test_a_beta_after_an_alpha_freezes_the_wire(self):
        self.assert_rules_from_tags("2", ["v2.0.0a1", "v2.0.0b1", "v1.3.0rc4"], "FILE", "2.0.0b1")

    def test_with_no_tags_every_field_is_kept(self):
        self.assert_rules_from_tags("2", [], "FILE", "")
        self.assert_rules_from_tags("2", ["v2.0.0a1"], "FILE", "")   # an alpha alone releases nothing

    def test_tags_are_ranked_in_pep440_order_not_listed_order(self):
        # b < rc < final for one base; the numbers alone would put b3 above rc1, 1.10 below 1.9
        self.assert_rules_from_tags("2", ["v1.4.0b3", "v1.4.0rc1", "v1.4.0"], "WIRE", "1.4.0")
        self.assert_rules_from_tags("2", ["v1.4.0", "v1.4.0rc1", "v1.4.0b3"], "WIRE", "1.4.0")
        self.assert_rules_from_tags("2", ["v1.9.0", "v1.10.0"], "WIRE", "1.10.0")

    def test_only_release_spellings_with_the_prefix_count(self):
        self.assert_rules_from_tags("2", ["protocol/v2.0.0", "v1.3.0rc4"], "WIRE", "1.3.0rc4")
        self.assert_rules_from_tags("2", ["v2.0.0.dev1", "v2.0.0-rc1", "v1.3.0rc4"], "WIRE", "1.3.0rc4")
        self.assert_rules_from_tags("2", ["protocol/v2.0.0a1", "protocol/v1.3.0rc4", "v2.0.0"],
                                    "WIRE", "1.3.0rc4", prefix="protocol/v")


if __name__ == "__main__":
    unittest.main()
