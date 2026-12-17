#!/usr/bin/env bash
# Which buf breaking-change rules apply to this tree: FILE or WIRE. They follow the wire version
# this tree declares (../PROTOCOL_VERSION) against the last release's, which is the MAJOR of the
# release's package version (RELEASING.md).
#
#   scripts/breaking-rules.sh <released-version>     e.g. 1.3.0rc4; empty when nothing is released
#   git tag --list 'v*' | scripts/breaking-rules.sh --tags v
#                                                    the last release is picked from the tag names
#                                                    on stdin that start with the prefix: the
#                                                    highest release spelling, alphas left out
#
# FILE while the tree speaks the released wire: robots of that release read what this tree sends,
#   so nothing may be removed, renamed, renumbered or retyped.
# WIRE once PROTOCOL_VERSION is one above the release's: the next robot release changes the wire
#   on purpose, and protocol_version tells the two apart (RELEASING.md). Fields may go
#   and names may change, but a removed field's number is reserved and a type change an older
#   reader would misparse is refused (buf's WIRE lets a wire-compatible one, uint32 to bool,
#   through; RELEASING.md leaves those to review).
# A beta or release candidate is a release here: 2.0.0rc1 freezes protocol 2 as 2.0.0 does. An
# alpha is not (--tags leaves it out), so 2.0.0a1 can be published for testing while protocol 2
# may still break; tools/release/check-release.sh keeps robot releases from pairing with one.
# Refuses a version that went down, or that rose by more than one since the release: every change
# until the next release rides on the one raise.
set -euo pipefail
cd "$(dirname "$0")/.."

# The highest X.Y.Z, X.Y.ZbN or X.Y.ZrcN after <prefix>, in PEP 440 order (b < rc < final for one
# base); tag names in any order, other spellings (alphas, .dev, other prefixes) ignored.
last_release() {
    awk -v prefix="$1" '
        index($0, prefix) != 1 { next }
        {
            v = substr($0, length(prefix) + 1)
            if (v !~ /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)((b|rc)(0|[1-9][0-9]*))?$/) next
            split(v, part, ".")
            match(part[3], /^[0-9]+/)
            patch = substr(part[3], 1, RLENGTH); pre = substr(part[3], RLENGTH + 1)
            rank = 3; num = 0
            if (pre ~ /^b/) { rank = 1; num = substr(pre, 2) } else if (pre ~ /^rc/) { rank = 2; num = substr(pre, 3) }
            printf "%d %d %d %d %d %s\n", part[1], part[2], patch, rank, num, v
        }' | sort -k1,1n -k2,2n -k3,3n -k4,4n -k5,5n | tail -n 1 | cut -d' ' -f6
}

if [ "${1-}" = --tags ]; then
    released=$(last_release "${2?usage: scripts/breaking-rules.sh --tags <tag-prefix> < tag names}")
else
    released=${1-}
fi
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
