#!/usr/bin/env bash
# Run only in the disposable Actions checkout after collecting data.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true ]] || exit 2
git diff --cached --quiet || { echo 'Unexpected staged files'; exit 1; }
files=(data/checked.json data/summary-versions.json data/papers/*.jsonl affiliations.json pdf-checked.json)

for attempt in 1 2 3; do
  git fetch --no-tags origin refs/heads/main
  tip=$(git rev-parse FETCH_HEAD)
  if [[ $(git rev-parse HEAD) != "$tip" ]]; then
    git merge-base --is-ancestor HEAD "$tip"
    if ! git diff --quiet HEAD "$tip" -- data/ snapshot.json affiliations.json pdf-checked.json; then
      echo '::error::Archive data changed upstream. Rerun the refresh from current main.'
      exit 1
    fi
    # UI changes can arrive while the HTML and PDF requests are in flight.
    # A fast-forward retains the unstaged data and never rewrites upstream.
    git merge --ff-only "$tip"
    bash .github/verify.sh tools
  fi
  bash .github/verify.sh site
  [[ "$SAVE_UPDATES" == true ]] || exit 0

  git add -- "${files[@]}"
  if git diff --cached --quiet; then exit 0; fi
  # Keep the checkout at the validated base so a lost push race can retry
  # with the same downloaded files and a freshly built site.
  candidate=$(git -c user.name='github-actions[bot]' \
    -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
    commit-tree "$(git write-tree)" -p "$tip" -m 'Refresh the cs.CV archive and paper affiliations')
  git restore --staged -- "${files[@]}"
  if git push origin "$candidate:refs/heads/main"; then exit 0; fi
  echo "::warning::Data push failed on attempt $attempt. Checking main again."
done
echo '::error::Could not save validated updates after three attempts.'
exit 1
