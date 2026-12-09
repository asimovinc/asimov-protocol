#!/usr/bin/env bash
# Which buf breaking-change rules apply to this tree: FILE or WIRE. They follow the wire version
# this tree declares (../PROTOCOL_VERSION) against the last release's, which is the MAJOR of the
# release's package version (RELEASING.md).
#
#   scripts/breaking-rules.sh <released-version>     e.g. 1.3.0rc4; empty when nothing is released
#
# FILE while the tree speaks the released wire: robots of that release read what this tree sends,
#   so nothing may be removed, renamed, renumbered or retyped.
# WIRE once PROTOCOL_VERSION is one above the release's: the next robot release changes the wire
#   on purpose, and protocol_version tells the two apart (RELEASING.md). Fields may go
#   and names may change, but a removed field's number is reserved and a type change an older
#   reader would misparse is refused (buf's WIRE lets a wire-compatible one, uint32 to bool,
#   through; RELEASING.md leaves those to review).
# A release candidate is a release here: 2.0.0rc1 freezes protocol 2 as 2.0.0 does.
# Refuses a version that went down, or that rose by more than one since the release: every change
# until the next release rides on the one raise.
set -euo pipefail
cd "$(dirname "$0")/.."

released=${1-}
current=$(sed -e 's/#.*//' -e '/^[[:space:]]*$/d' PROTOCOL_VERSION)
if ! [[ $current =~ ^[1-9][0-9]*$ ]]; then
    echo "error: PROTOCOL_VERSION must hold one positive integer besides its # comments (found: '$current')" >&2
    exit 1
fi

if [ -z "$released" ]; then
    echo "breaking rules FILE: protocol_version $current, no release to compare with" >&2
    echo FILE
    exit 0
fi
if ! [[ $released =~ ^([0-9]+)\. ]]; then
    echo "error: '$released' is not a release version" >&2
    exit 1
fi
released_major=$((10#${BASH_REMATCH[1]}))

if [ "$current" -lt "$released_major" ]; then
    echo "error: PROTOCOL_VERSION is $current, below $released_major, the wire of the last release ($released): it never goes down" >&2
    exit 1
fi
if [ "$current" -gt $((released_major + 1)) ]; then
    echo "error: PROTOCOL_VERSION is $current, but the last release ($released) speaks $released_major: it rises by one per release, so every change until the next release rides on $((released_major + 1)) (RELEASING.md)" >&2
    exit 1
fi
if [ "$current" -eq "$released_major" ]; then
    echo "breaking rules FILE: protocol_version $current, as the last release ($released)" >&2
    echo FILE
else
    echo "breaking rules WIRE: protocol_version $current, one above the last release ($released)" >&2
    echo WIRE
fi
