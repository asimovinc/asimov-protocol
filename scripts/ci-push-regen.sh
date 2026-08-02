#!/usr/bin/env bash
# CI-only helper: push the staged regeneration as a GITHUB-SIGNED commit.
#
# Why not `git push`? A commit made on a runner is unsigned regardless of the
# token used — tokens authenticate pushes, they don't sign commits. Creating
# the commit through GitHub's GraphQL `createCommitOnBranch` mutation instead
# makes GitHub sign it server-side (verified badge), attributed to the token's
# identity: a GitHub App → `<app>[bot]` (the proper bot role), a fine-grained
# PAT → the PAT's owner.
#
# Inputs (env): GH_TOKEN (auth), REPO ("owner/name"), BRANCH (head branch),
# MESSAGE (commit message). Reads the STAGED diff (git add -A already run).
set -euo pipefail

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
: > "$tmp/add.ndjson"
: > "$tmp/del.ndjson"

# Build ONE ndjson object per changed file, streamed to a file — never carried
# in a shell variable passed to jq via --argjson. A full gen/ regeneration is
# ~4.5k lines of base64; accumulated on argv it overflows ARG_MAX
# ("Argument list too long", exit 126) and the bot can't push. A single file's
# base64 likewise goes in via --rawfile, not --arg, so one large module can't
# trip MAX_ARG_STRLEN either.
#
# -z: NUL-delimited (immune to core.quotePath mangling and any odd path bytes).
# --no-renames: CRITICAL — a rename row (R100) carries TWO paths; the pairwise
# status/path reader below would corrupt the payload. With --no-renames a
# rename is plain A + D rows. (A renamed proto trivially triggers R: old/new
# generated files share >50% content.)
while IFS= read -r -d '' st && IFS= read -r -d '' path; do
    case "$st" in
        D*)
            jq -cn --arg p "$path" '{path: $p}' >> "$tmp/del.ndjson"
            ;;
        *)
            base64 -w0 "$path" | tr -d '\n' > "$tmp/b64"  # own line so a read failure trips set -e (pipefail)
            jq -cn --arg p "$path" --rawfile c "$tmp/b64" \
                '{path: $p, contents: $c}' >> "$tmp/add.ndjson"
            ;;
    esac
done < <(git diff --cached --name-status -z --no-renames)

# Slurp each ndjson stream into a JSON array via a FILE (jq reads it, no argv).
jq -cs '.' "$tmp/add.ndjson" > "$tmp/additions.json"
jq -cs '.' "$tmp/del.ndjson" > "$tmp/deletions.json"

head_oid=$(git rev-parse HEAD)

# --slurpfile reads each array file (one JSON array) into a 1-element array, so
# the actual array is $add[0] / $del[0]. Payload is assembled entirely from
# files — the mutation JSON never touches the command line.
jq -n \
    --arg repo "$REPO" --arg branch "$BRANCH" --arg msg "$MESSAGE" \
    --arg oid "$head_oid" \
    --slurpfile add "$tmp/additions.json" --slurpfile del "$tmp/deletions.json" '
    {
      query: "mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }",
      variables: { input: {
        branch: { repositoryNameWithOwner: $repo, branchName: $branch },
        expectedHeadOid: $oid,
        message: { headline: $msg },
        fileChanges: { additions: $add[0], deletions: $del[0] }
      }}
    }' > "$tmp/regen-mutation.json"

resp=$(curl -sS -X POST https://api.github.com/graphql \
    -H "Authorization: bearer $GH_TOKEN" \
    -H "Content-Type: application/json" \
    --data @"$tmp/regen-mutation.json")

oid=$(jq -r '.data.createCommitOnBranch.commit.oid // empty' <<<"$resp")
if [ -z "$oid" ]; then
    echo "::error::createCommitOnBranch failed: $(jq -c '.errors // .' <<<"$resp" | head -c 400)" >&2
    exit 1
fi
echo "pushed signed regeneration commit: $oid"
