/* The generated messages with the vendored nanopb runtime (gen/c/nanopb): a
 * RobotCommand encodes and decodes back to itself, and the generated header is the runtime's
 * release (pb.h refuses another's at compile time). Run by tools/ci/protocol-check.sh and the
 * mirror's CI with the same flags the firmware uses. */
#include <stdio.h>
#include <string.h>

#include "asimov_protocol/asimov_command.pb.h"
#include "asimov_protocol/protocol_version.generated.h"
#include "asimov_protocol/asimov_state.pb.h"
#include "pb_decode.h"
#include "pb_encode.h"

/* Where a peer finds the version is the one part of the wire that never changes: a reader of
 * any version must find it there to tell that the other side speaks another. */
_Static_assert(asimov_io_RobotCommand_protocol_version_tag == 8,
               "RobotCommand.protocol_version must stay field 8");
_Static_assert(asimov_io_RobotState_protocol_version_tag == 24,
               "RobotState.protocol_version must stay field 24");
_Static_assert(asimov_io_RobotCommand_direct_joint_control_tag == 13,
               "RobotCommand.direct_joint_control must use the new field 13");

#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            fprintf(stderr, "%s:%d: CHECK failed: %s\n", __FILE__, __LINE__,   \
                    #cond);                                                    \
            return 1;                                                          \
        }                                                                      \
    } while (0)

int main(void)
{
    asimov_io_RobotCommand cmd = asimov_io_RobotCommand_init_zero;
    cmd.protocol_version = ASIMOV_PROTOCOL_VERSION;
    cmd.sequence = 42;
    cmd.firmware_epoch_id = 0x0123456789abcdefULL;
    cmd.which_command_data = asimov_io_RobotCommand_direct_joint_control_tag;
    cmd.command_data.direct_joint_control.positions_count = 25;
    for (int i = 0; i < 25; i++) cmd.command_data.direct_joint_control.positions[i] = 0.01f * (float)i;

    uint8_t buf[asimov_io_RobotCommand_size];
    pb_ostream_t out = pb_ostream_from_buffer(buf, sizeof buf);
    CHECK(pb_encode(&out, asimov_io_RobotCommand_fields, &cmd));

    asimov_io_RobotCommand back = asimov_io_RobotCommand_init_zero;
    pb_istream_t in = pb_istream_from_buffer(buf, out.bytes_written);
    CHECK(pb_decode(&in, asimov_io_RobotCommand_fields, &back));

    CHECK(back.protocol_version == ASIMOV_PROTOCOL_VERSION);
    CHECK(back.sequence == 42);
    CHECK(back.firmware_epoch_id == 0x0123456789abcdefULL);
    CHECK(back.which_command_data == asimov_io_RobotCommand_direct_joint_control_tag);
    CHECK(back.command_data.direct_joint_control.positions_count == 25);
    CHECK(memcmp(back.command_data.direct_joint_control.positions,
                 cmd.command_data.direct_joint_control.positions,
                 sizeof cmd.command_data.direct_joint_control.positions) == 0);
    printf("nanopb round trip OK (%u bytes)\n", (unsigned)out.bytes_written);
    return 0;
}
