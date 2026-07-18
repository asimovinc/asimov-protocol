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
while IFS=$'\t' read -r st path; do
    [ -z "$path" ] && continue
    case "$st" in
        D)
            deletions=$(jq -c --arg p "$path" '. + [{path: $p}]' <<<"$deletions")
            ;;
        *)
            additions=$(jq -c --arg p "$path" --arg c "$(base64 -w0 "$path")" \
                '. + [{path: $p, contents: $c}]' <<<"$additions")
            ;;
    esac
done < <(git diff --cached --name-status)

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
