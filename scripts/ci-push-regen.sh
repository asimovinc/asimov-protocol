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

additions="[]"
deletions="[]"
# -z: NUL-delimited (immune to core.quotePath mangling and any odd path bytes).
# --no-renames: CRITICAL — a rename row (R100) carries TWO paths; the pairwise
# status/path reader below would corrupt the payload. With --no-renames a
# rename is plain A + D rows. (A renamed proto trivially triggers R: old/new
# generated files share >50% content.)
while IFS= read -r -d '' st && IFS= read -r -d '' path; do
    case "$st" in
        D*)
            deletions=$(jq -c --arg p "$path" '. + [{path: $p}]' <<<"$deletions")
            ;;
        *)
            contents=$(base64 -w0 "$path")  # own line so a read failure trips set -e
            additions=$(jq -c --arg p "$path" --arg c "$contents" \
                '. + [{path: $p, contents: $c}]' <<<"$additions")
            ;;
    esac
done < <(git diff --cached --name-status -z --no-renames)

head_oid=$(git rev-parse HEAD)

jq -n \
    --arg repo "$REPO" --arg branch "$BRANCH" --arg msg "$MESSAGE" \
    --arg oid "$head_oid" --argjson add "$additions" --argjson del "$deletions" '
    {
      query: "mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }",
      variables: { input: {
        branch: { repositoryNameWithOwner: $repo, branchName: $branch },
        expectedHeadOid: $oid,
        message: { headline: $msg },
        fileChanges: { additions: $add, deletions: $del }
      }}
    }' > /tmp/regen-mutation.json

resp=$(curl -sS -X POST https://api.github.com/graphql \
    -H "Authorization: bearer $GH_TOKEN" \
    -H "Content-Type: application/json" \
    --data @/tmp/regen-mutation.json)

oid=$(jq -r '.data.createCommitOnBranch.commit.oid // empty' <<<"$resp")
if [ -z "$oid" ]; then
    echo "::error::createCommitOnBranch failed: $(jq -c '.errors // .' <<<"$resp" | head -c 400)" >&2
    exit 1
fi
echo "pushed signed regeneration commit: $oid"
