#!/usr/bin/env bash
# Brand guard: fails when user-facing text names the old brand "Sendmux".
#
#   scripts/brand-guard.sh [--base REF]  check lines added since REF (default origin/main)
#   scripts/brand-guard.sh --all         check every tracked line (inventory)
#   scripts/brand-guard.sh FILE...       check these files (used by the self-test)
#   scripts/brand-guard.sh --self-test   prove the guard flags its bad fixture and passes its good one
#
# Scope: pathspecs in .github/brand-guard-paths.
# Allow-list: Perl regexes in .github/brand-guard.allow, one per line, each with its reason.
# A line passes when nothing case-insensitively matching "sendmux" is left after the
# allow-list matches are removed.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
here=$(dirname "$0")
export BRAND_GUARD_ALLOW=.github/brand-guard.allow

# stdin: path:line:text
filter() {
  perl -ne '
    BEGIN {
      open my $fh, "<", $ENV{BRAND_GUARD_ALLOW} or die "missing $ENV{BRAND_GUARD_ALLOW}\n";
      @allow = map { chomp; qr/$_/ } grep { !/^\s*(#|$)/ } <$fh>;
    }
    my ($loc, $text) = /^(.+?:\d+):(.*)$/ or next;
    my $t = $text;
    $t =~ s/$_//g for @allow;
    print "$loc:$text\n" if $t =~ /sendmux/i;
  '
}

scan_files() { grep -n -i -H sendmux "$@" | filter || true; }

specs() { grep -v -e '^#' -e '^$' .github/brand-guard-paths; }

if [[ "${1:-}" == "--self-test" ]]; then
  bad=$(scan_files "$here/brand-guard.fixture-bad.txt" | wc -l | tr -d ' ')
  want=$(grep -c . "$here/brand-guard.fixture-bad.txt")
  good=$(scan_files "$here/brand-guard.fixture-good.txt")
  if [[ "$bad" != "$want" || -n "$good" ]]; then
    echo "brand-guard self-test failed: flagged $bad of $want bad lines; good lines flagged:"
    echo "$good"
    exit 1
  fi
  echo "brand-guard self-test passed: $bad/$want bad lines flagged, 0 good lines flagged"
  exit 0
fi

paths=()
while IFS= read -r spec; do paths+=("$spec"); done < <(specs)

if [[ "${1:-}" == "--all" ]]; then
  hits=$(git grep -n -I -i sendmux -- "${paths[@]}" | filter || true)
elif [[ $# -gt 0 && "$1" != "--base" ]]; then
  hits=$(scan_files "$@")
else
  base=${2:-origin/main}
  hits=$(git diff -U0 --no-color --no-ext-diff "$base"...HEAD -- "${paths[@]}" | perl -ne '
    if (/^\+\+\+ (?:b\/)?(.*)$/) { $f = $1; next }
    if (/^@@ -\S+ \+(\d+)/) { $n = $1; next }
    if (/^\+/) { print "$f:$n:", substr($_, 1); $n++ }
  ' | filter || true)
fi

if [[ -n "$hits" ]]; then
  echo "$hits"
  echo
  echo "brand-guard: user-facing text says Sendmux. Write Qubrics."
  echo "A live legacy identifier that must keep its name: add a pattern and its reason to $BRAND_GUARD_ALLOW."
  exit 1
fi
echo "brand-guard: no Sendmux in user-facing text"
