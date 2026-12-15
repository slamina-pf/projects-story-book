#!/usr/bin/env bash
# Stop / SubagentStop hook: enforces the CLAUDE.md rule that every component in
# src/components/<Name>/ (and every template in src/templates/<app>/<Name>/) has a <Name>.test.tsx
# that is kept up to date and passing.
#
# Exit 0  -> Claude may finish.
# Exit 2  -> Claude is blocked from finishing; stderr is fed back to it as the reason.
#
# 1. Missing <Name>.test.tsx                    -> always blocks.
# 2. <Name>.tsx changed but its test did not    -> blocks once (skipped when stop_hook_active).
# 3. Tests of changed components fail           -> blocks once (skipped when stop_hook_active).
# "Changed" = uncommitted changes in git (modified, staged, or new files).

set -uo pipefail

cd "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}" || exit 0
[ -d src/components ] || exit 0

input="$(cat)"
stop_hook_active="$(printf '%s' "$input" | jq -r '.stop_hook_active // false' 2>/dev/null || echo false)"

# --- 1. every component folder needs its test file -------------------------------
missing=()
for dir in src/components/*/ src/templates/*/*/; do
  [ -d "$dir" ] || continue
  name="$(basename "$dir")"
  if [ -f "$dir$name.tsx" ] && [ ! -f "$dir$name.test.tsx" ]; then
    missing+=("$dir$name.test.tsx")
  fi
done

if [ ${#missing[@]} -gt 0 ]; then
  {
    echo "Component test rule (CLAUDE.md > Testing): these components have no test file:"
    printf '  - %s\n' "${missing[@]}"
    echo "Create each one following the 'Minimum tests per component' table, then run: npm test -- <component dir>"
  } >&2
  exit 2
fi

# --- which components have uncommitted changes? ----------------------------------
changed_files="$(git status --porcelain --untracked-files=all -- src/components src/templates 2>/dev/null | sed -E 's/^.{3}//; s/.* -> //')"
[ -n "$changed_files" ] || exit 0

# A second stop attempt after we already blocked once: don't loop, let Claude finish.
[ "$stop_hook_active" = "true" ] && exit 0

changed_dirs=()
stale_tests=()
while IFS= read -r dir; do
  [ -n "$dir" ] || continue
  name="$(basename "$dir")"
  [ -f "$dir/$name.tsx" ] || continue
  changed_dirs+=("$dir")
  if grep -qx "$dir/$name.tsx" <<<"$changed_files" && ! grep -qx "$dir/$name.test.tsx" <<<"$changed_files"; then
    stale_tests+=("$dir/$name.test.tsx")
  fi
done < <(sed -nE 's#^(src/components/[^/]+|src/templates/[^/]+/[^/]+)/.*#\1#p' <<<"$changed_files" | sort -u)

[ ${#changed_dirs[@]} -gt 0 ] || exit 0

# --- 2. component changed, test not touched --------------------------------------
if [ ${#stale_tests[@]} -gt 0 ]; then
  {
    echo "Component test rule (CLAUDE.md > Testing): these components changed but their tests did not:"
    printf '  - %s\n' "${stale_tests[@]}"
    echo "Add or update tests for the new/changed behavior. If the change truly needs no new test"
    echo "(e.g. a pure styling tweak), say so explicitly to the user instead."
  } >&2
  exit 2
fi

# --- 3. tests for changed components must pass -----------------------------------
if ! output="$(NO_COLOR=1 FORCE_COLOR=0 npx vitest --run "${changed_dirs[@]}" 2>&1)"; then
  {
    echo "Component tests are failing for: ${changed_dirs[*]}"
    echo "Fix them before finishing (npx vitest --run ${changed_dirs[*]})."
    clean="$(printf '%s\n' "$output" | grep -vE 'configLoader|__dirname|IGNORE_WARNING|DEP0205|trace-deprecation|^\s+at ')"
    echo "Failures:"
    printf '%s\n' "$clean" | grep -E 'FAIL|×|Error|Expected|Received|expected' | head -30
    echo "Summary:"
    printf '%s\n' "$clean" | grep -E 'Test Files|Tests ' | tail -2
  } >&2
  exit 2
fi

exit 0
