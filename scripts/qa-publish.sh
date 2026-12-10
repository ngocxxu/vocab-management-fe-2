#!/usr/bin/env bash
# Publishes one PR's QA screenshots to the qa-screenshots branch, then writes the PR comment body.
#
# Usage: bash scripts/qa-publish.sh <screenshot-dir> <pr-number> <head-sha> <comment-file> <test-outcome>
#
# Images go to pr-<number>/<head-sha>/. The sha in the path means a later push never replaces the
# images an older comment links to.
# Env: GITHUB_REPOSITORY (owner/repo), GH_TOKEN (push auth, optional), RUN_URL (run link, optional),
# REMOTE_URL (git remote; defaults to GitHub; a local path works for tests).
# Exit: 0 when the comment is written and the images (if any) are on the branch; 1 when the push failed.
set -euo pipefail

if (($# != 5)); then
  echo "usage: $0 <screenshot-dir> <pr-number> <head-sha> <comment-file> <test-outcome>" >&2
  exit 2
fi

SRC_DIR=$1
PR=$2
SHA=$3
COMMENT=$4
OUTCOME=$5

BRANCH=qa-screenshots
DEST="pr-${PR}/${SHA}"
SHORT=${SHA:0:7}
REPO=${GITHUB_REPOSITORY:-owner/repo}
REMOTE_URL=${REMOTE_URL:-https://github.com/${REPO}.git}
RAW_BASE="https://raw.githubusercontent.com/${REPO}/${BRANCH}/${DEST}"
WORK=

shopt -s nullglob
PNGS=("${SRC_DIR}"/*.png)
trap 'if [[ -n "$WORK" ]]; then rm -rf "$WORK"; fi' EXIT

# Runs git with the token as an HTTP header, so the token never appears in a remote URL.
git_remote() {
  if [[ -n "${GH_TOKEN:-}" ]]; then
    local basic
    basic=$(printf 'x-access-token:%s' "$GH_TOKEN" | base64 | tr -d '\n')
    git -c "http.extraheader=AUTHORIZATION: basic ${basic}" "$@"
  else
    git "$@"
  fi
}

# One attempt, in the fresh repo $WORK. Each step checks its own status, because set -e does not
# stop a function that runs inside `if` or `||`.
push_attempt() {
  git init -q "$WORK" || return 1
  # The throwaway repo must not pick up the developer's global signing or hook settings.
  git -C "$WORK" config commit.gpgsign false || return 1
  git -C "$WORK" config core.hooksPath /dev/null || return 1
  git -C "$WORK" remote add origin "$REMOTE_URL" || return 1
  # Start from the newest branch tip, so a retry after another PR's push still fast-forwards.
  if git_remote -C "$WORK" fetch -q --depth 1 origin "$BRANCH" 2>/dev/null; then
    git -C "$WORK" checkout -q --detach FETCH_HEAD || return 1
  else
    # The branch does not exist yet, so start it with a root commit.
    git -C "$WORK" checkout -q --orphan "$BRANCH" || return 1
  fi
  mkdir -p "$WORK/$DEST" || return 1
  cp "${PNGS[@]}" "$WORK/$DEST/" || return 1
  git -C "$WORK" add -- "$DEST" || return 1
  if ! git -C "$WORK" diff --cached --quiet; then
    git -C "$WORK" \
      -c user.name="github-actions[bot]" \
      -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
      commit -q -m "chore(qa): screenshots for PR #${PR} at ${SHORT}" || return 1
  fi
  git_remote -C "$WORK" push -q origin "HEAD:refs/heads/${BRANCH}"
}

# Each retry starts again in a new repo, so a rejected push (another PR pushed first) picks up the new tip.
push_images() {
  local attempt
  for attempt in 1 2 3; do
    if [[ -n "$WORK" ]]; then rm -rf "$WORK"; fi
    WORK=$(mktemp -d) || return 1
    if push_attempt; then
      return 0
    fi
    echo "push failed (attempt ${attempt}), retrying" >&2
    sleep $((attempt * 5))
  done
  echo "could not push the screenshots to ${BRANCH}" >&2
  return 1
}

# $1 is the publish status. The comment is written in every case, so a reviewer sees why images are missing.
write_comment() {
  local publish_status=$1 png file label
  {
    echo '<!-- qa-screenshots -->'
    echo "### QA screenshots for \`${SHORT}\`"
    echo
    echo "Test run: **${OUTCOME}**. Light mode, test data only."
    if [[ -n "${RUN_URL:-}" ]]; then
      echo "Run log: ${RUN_URL}"
    fi
    echo
    if ((publish_status != 0)); then
      echo "The screenshots could not be published. Open the run log for details."
    elif ((${#PNGS[@]} == 0)); then
      echo "No screenshots were produced. Open the run log to see why (often e2e/qa-shots.json is invalid)."
    else
      for png in "${PNGS[@]}"; do
        file=$(basename "$png")
        # 01-dashboard--1440.png becomes "dashboard at 1440px".
        label=$(sed -E 's/^[0-9]+-//; s/\.png$//; s/--([0-9]+)$/ at \1px/' <<< "$file")
        echo "#### ${label}"
        echo
        echo "![${label}](${RAW_BASE}/${file})"
        echo
      done
    fi
  } > "$COMMENT"
}

PUBLISH_STATUS=0
if ((${#PNGS[@]} > 0)); then
  push_images || PUBLISH_STATUS=$?
fi
write_comment "$PUBLISH_STATUS"
if ((PUBLISH_STATUS != 0)); then
  echo "could not publish the screenshots" >&2
fi
exit "$PUBLISH_STATUS"
