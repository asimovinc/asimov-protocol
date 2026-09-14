# RobotState fault catalog

This layout mirrors Firmware PR #52 and `source/lib/error_flags.h`: bit 0 is
the sticky fault-DAMP latch, bits 1 through 16 correspond to critical
`AlertId_E` values 0 through 15, and bits 17 through 31 are reserved. A
Firmware change to that wire layout requires a matching Protocol source update.

Generation is intentionally self-contained. It validates this checked-in
catalog and does not read or depend on a Firmware checkout.
