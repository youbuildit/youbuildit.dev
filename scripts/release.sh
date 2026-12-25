#!/usr/bin/env bash
# Publish the next patch release from main's head. See docs/contributing.md.
set -euo pipefail
cd "$(dirname "$0")/.."
repository=youbuildit/youbuildit.dev

die() {
  echo "release: $*" >&2
  exit 1
}

# Bellows tests the committed head; a dirty tree means it is not what is on disk.
[[ -z "$(git status --porcelain)" ]] || die "commit or set aside local changes first"
git fetch --tags origin main
head="$(git rev-parse HEAD)"
[[ "$head" == "$(git rev-parse origin/main)" ]] || die "check out origin/main first"

# Versions come from origin's tags: a tag that exists only here was never published.
tags="$(git ls-remote --tags --refs origin | sed 's|.*refs/tags/||' |
  { grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' || true; } | sort -V)"
tag="$(git tag --points-at "$head" | { grep -Fx -f <(echo "$tags") || true; } | sort -V | tail -n 1)"

if [[ -n "$tag" ]]; then
  draft="$(gh release list --repo "$repository" --limit 1000 --json tagName,isDraft \
    --jq ".[] | select(.tagName == \"$tag\") | .isDraft")"
  case "$draft" in
  false)
    echo "release: main's head is already released as $tag"
    exit 0
    ;;
  true) die "$tag has an unfinished draft; delete it with 'gh release delete $tag' and run again" ;;
  esac
else
  latest="$(echo "$tags" | tail -n 1)"
  if [[ -n "$latest" ]]; then
    tag="${latest%.*}.$((${latest##*.} + 1))"
  else
    tag=v0.1.0
  fi
fi

bellows verify --repository "$repository" --base origin/main --head HEAD --mode head --profile local

# gh creates the tag together with the release, so a failed run leaves no stray tag.
gh release create "$tag" --repo "$repository" --target "$head" --title "$tag" --generate-notes
echo "release: published $tag"
