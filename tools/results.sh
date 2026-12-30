#!/bin/bash
# Waits for the tests of a pushed commit on GitHub and says how they went. Use: tools/results.sh [commit]
# Ends with 0 when all passed, 1 when something failed, 2 when they are still running after 9 minutes (run it again).
R=repos/mdsmith577/trucking-simulator; SHA=$(git rev-parse "${1:-HEAD}") || exit 1
for i in $(seq 27); do s=$(gh api "$R/actions/runs?head_sha=$SHA" --jq '.workflow_runs[0]|select(.)|[.status,.conclusion,.run_started_at,.updated_at]|@tsv'); [[ "$s" == completed* ]] && break; sleep 20; done
if [[ "$s" != completed* ]]; then echo "Not finished: ${s:-no run found for $SHA}"; exit 2; fi
echo "$s"; J=$(gh api "$R/commits/$SHA/check-runs?per_page=100" --jq '.check_runs[]|select(.app.slug=="github-actions")|[.id,.name,.conclusion]|@tsv')
echo "$J" | awk -F'\t' '$3=="success"{n++} $3!="success"{print "NOT PASSED: "$2" ("$3")"} END{print n+0" jobs passed"}'
echo "$J" | while IFS=$'\t' read -r id name _; do gh api "$R/check-runs/$id/annotations" --jq '.[]|select(.annotation_level!="notice" and .title!="")|"\(.title): \(.message)"' | cut -c1-700; done
echo "$J" | grep -qP '\tAll tests\tsuccess$' && echo 'ALL TESTS PASSED' || { echo 'TESTS FAILED'; exit 1; }
