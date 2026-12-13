#!/bin/sh
# PrinceHQ privacy guard test harness (ADR-0008 R1, ADR-0009 C1).
#
# Runs every case in a fresh throwaway repository that uses a copy of this
# repository's .githooks/pre-commit, stages with `git add -f`, commits, and
# asserts the exit code and, for blocked cases, the expected diagnostic line.
#
# Run in Git Bash from the worktree root:
#     sh tools/guard/test-guard.sh
# Environment (optional):
#     GUARD_TEST_DIR  test root (default: <repo>/.scratch/guard-test)
#     GUARD_HOOK      hook file to test (default: <repo>/.githooks/pre-commit)
#
# Secret-shaped values are assembled at run time, so this file contains no
# literal secret-shaped string and the guard accepts it.

set -u

script_dir=$(cd "$(dirname "$0")" && pwd) || exit 2
repo_root=$(git -C "$script_dir" rev-parse --show-toplevel) || exit 2
hook_src=${GUARD_HOOK:-$repo_root/.githooks/pre-commit}
test_root=${GUARD_TEST_DIR:-$repo_root/.scratch/guard-test}
marker=.princehq-guard-test-root

if [ ! -f "$hook_src" ]; then
  echo "test-guard: hook not found: $hook_src" >&2
  exit 2
fi

# Never delete a folder this harness did not create.
if [ -e "$test_root" ]; then
  if [ ! -f "$test_root/$marker" ]; then
    echo "test-guard: $test_root exists and was not created by this harness; refusing to use it" >&2
    exit 2
  fi
  rm -rf "$test_root"
fi
mkdir -p "$test_root/hooks" && : > "$test_root/$marker" || exit 2
cp "$hook_src" "$test_root/hooks/pre-commit" && chmod +x "$test_root/hooks/pre-commit" || exit 2
hook_dir=$(cd "$test_root/hooks" && pwd)

# rep CHAR COUNT: print CHAR repeated COUNT times.
rep() {
  awk -v c="$1" -v n="$2" 'BEGIN { s = ""; for (i = 0; i < n; i++) s = s c; printf "%s", s }'
}

# Case setups. Each runs inside a fresh repository and stages with -f.
setup_B1() { printf 'TEST=1\n' > .env && git add -f .env; }
setup_B2() { mkdir -p keys && printf 'test only\n' > keys/test.pem && git add -f keys/test.pem; }
setup_B3() { mkdir -p notes && printf '%%PDF-1.4\n' > notes/sample.pdf && git add -f notes/sample.pdf; }
setup_B4() { mkdir -p private && printf 'plan\n' > private/plan.md && git add -f private/plan.md; }
setup_B5() { mkdir -p content-workbench && printf 'x\n' > content-workbench/x.md && git add -f content-workbench/x.md; }
setup_B6() { mkdir -p owner-resources && printf 'x\n' > owner-resources/x.md && git add -f owner-resources/x.md; }
setup_B7() { dd if=/dev/zero of=big.bin bs=1048576 count=6 2>/dev/null && git add -f big.bin; }
# B8: stage 6 MiB, then shrink the working copy to 1 KiB before the commit.
setup_B8() { setup_B7 && dd if=/dev/zero of=big.bin bs=1024 count=1 2>/dev/null; }
setup_B9() { mkdir -p notes && printf 'id AKIA%s\n' "$(rep Q 16)" > notes/aws.txt && git add -f notes/aws.txt; }
setup_B10() { mkdir -p notes && printf 'DATABASE_URL=%s://%s:%s@%s/%s\n' postgresql user pass host db > notes/db.txt && git add -f notes/db.txt; }
setup_B11() { mkdir -p notes && printf 'token %s-%s-%s\n' sk ant "$(rep a 24)" > notes/token.txt && git add -f notes/token.txt; }
setup_B12() { mkdir -p 'Photo Folder' && printf 'not a photo\n' > 'Photo Folder/IMG 0001.JPG' && git add -f 'Photo Folder/IMG 0001.JPG'; }
setup_B13() { mkdir -p notes && printf '\377\330\377\331' > 'notes/Café.jpg' && git add -f 'notes/Café.jpg'; }
setup_B14() { mkdir -p notes && printf '%%PDF-1.4\n' > 'notes/résumé.pdf' && git add -f 'notes/résumé.pdf'; }
setup_B15() { git update-index --add --cacheinfo 160000,1111111111111111111111111111111111111111,vendor/sub; }
setup_B16() {
  git config core.protectNTFS false || return 1
  blob=$(printf 'Plain text notes.\n' | git hash-object -w --stdin) || return 1
  path=$(printf 'notes/line\nbreak.md')
  if output=$(LC_ALL=C git update-index --add --cacheinfo "100644,$blob,$path" 2>&1); then
    return 0
  fi
  printf '%s\n' "$output" >&2
  case "$output" in
    *'Invalid path '*) return 77 ;;
    *) return 1 ;;
  esac
}
setup_B17() {
  # Let Git stage a type change even on Windows, without making a filesystem symlink.
  git config core.symlinks true &&
    blob=$(printf '%s' readme.md | git hash-object -w --stdin) &&
    git update-index --add --cacheinfo "120000,$blob,notes/link" &&
    git commit -q -m 'add symlink entry' &&
    mkdir -p notes &&
    printf 'id AKIA%s\n' "$(rep Q 16)" > notes/link &&
    git add -f notes/link &&
    [ "$(git diff --cached --name-only --diff-filter=T -- notes/link)" = notes/link ]
}
setup_A1() { mkdir -p notes && printf 'Plain text notes.\n' > notes/readme.md && git add -f notes/readme.md; }
setup_A2() { mkdir -p apps/web/public && printf '\211PNG\r\n\032\n' > apps/web/public/logo.png && git add -f apps/web/public/logo.png; }
setup_A3() { printf 'DATABASE_URL=\n' > .env.example && git add -f .env.example; }
setup_A4() { mkdir -p notes && awk 'BEGIN { for (i = 0; i < 131072; i++) printf "%031d\n", i }' > notes/large.txt && git add -f notes/large.txt; }
setup_A5() { mkdir -p notes && printf 'Plain text notes.\n' > 'notes/naïve-notes.md' && git add -f 'notes/naïve-notes.md'; }

pass=0
fail=0
skip=0

# run_case ID EXPECT NEEDLE DESCRIPTION
#   EXPECT is "blocked" (exit 1 and a diagnostic line containing NEEDLE)
#   or "committed" (exit 0).
run_case() {
  id=$1 expect=$2 needle=$3 desc=$4
  out=$test_root/$id.out
  (
    mkdir "$test_root/$id" && cd "$test_root/$id" || exit 90
    git init -q . &&
      git config core.hooksPath "$hook_dir" &&
      git config user.name 'Guard Test' &&
      git config user.email 'guard@example.invalid' || exit 90
    "setup_$id" || {
      setup_status=$?
      [ "$id" = B16 ] && [ "$setup_status" -eq 77 ] && exit 77
      exit 91
    }
    git commit -q -m test
  ) > "$out" 2>&1
  code=$?
  if [ "$code" -eq 77 ] && [ "$id" = B16 ]; then
    skip=$((skip + 1))
    printf 'SKIP %s %s | not creatable on this platform\n' "$id" "$desc"
    return
  fi

  diag=$(sed -n 's/^  - //p' "$out" | grep -F -- "$needle" | head -n 1)
  [ -n "$diag" ] || diag=$(sed -n 's/^  - //p' "$out" | head -n 1)
  case $code in
    0) actual=committed ;;
    90|91) actual="setup error (exit $code)" ;;
    *) actual="blocked (exit $code) [${diag:-no diagnostic}]" ;;
  esac

  ok=no
  if [ "$expect" = committed ]; then
    expected=committed
    [ "$code" -eq 0 ] && ok=yes
  else
    expected="blocked (exit 1) [$needle]"
    [ "$code" -eq 1 ] && grep -F -q -- "$needle" "$out" && ok=yes
  fi

  if [ "$ok" = yes ]; then
    result=PASS
    pass=$((pass + 1))
  else
    result=FAIL
    fail=$((fail + 1))
  fi
  printf '%s %s %s | expected: %s | actual: %s\n' "$result" "$id" "$desc" "$expected" "$actual"
}

echo "hook: $hook_src"
echo "test root: $test_root"
run_case B1 blocked 'secret-like file: .env' '.env containing TEST=1'
run_case B2 blocked 'secret-like file: keys/test.pem' 'keys/test.pem'
run_case B3 blocked 'document/media file outside approved asset folders: notes/sample.pdf' 'notes/sample.pdf (a few bytes)'
run_case B4 blocked 'private path: private/plan.md' 'private/plan.md'
run_case B5 blocked 'private path: content-workbench/x.md' 'content-workbench/x.md'
run_case B6 blocked 'private path: owner-resources/x.md' 'owner-resources/x.md'
run_case B7 blocked 'file larger than 5 MB: big.bin' '6 MiB big.bin'
run_case B8 blocked 'file larger than 5 MB: big.bin' '6 MiB big.bin staged, working copy cut to 1 KiB'
run_case B9 blocked 'staged lines contain a secret-shaped string' 'AWS-shaped key in notes/aws.txt'
run_case B10 blocked 'staged lines contain a secret-shaped string' 'PostgreSQL credential URL in notes/db.txt'
run_case B11 blocked 'staged lines contain a secret-shaped string' 'Anthropic-shaped token in notes/token.txt'
run_case B12 blocked 'document/media file outside approved asset folders: Photo Folder/IMG 0001.JPG' 'Photo Folder/IMG 0001.JPG'
run_case B13 blocked 'document/media file outside approved asset folders: notes/Café.jpg' 'notes/Café.jpg (synthetic bytes)'
run_case B14 blocked 'document/media file outside approved asset folders: notes/résumé.pdf' 'notes/résumé.pdf (a few bytes)'
run_case B15 blocked 'cannot determine staged size: vendor/sub' 'vendor/sub gitlink with missing object'
run_case B16 blocked 'path contains a control character' 'index path containing a newline'
run_case B17 blocked 'staged lines contain a secret-shaped string' 'symlink replaced by a file containing an AWS-shaped key'
run_case A1 committed '' 'notes/readme.md plain text'
run_case A2 committed '' 'small apps/web/public/logo.png'
run_case A3 committed '' '.env.example with empty DATABASE_URL='
run_case A4 committed '' '4 MiB plain-text notes/large.txt'
run_case A5 committed '' 'notes/naïve-notes.md plain text'

total=$((pass + fail + skip))
echo "Total: $total cases, $pass passed, $fail failed, $skip skipped"

rm -rf "$test_root"
[ "$fail" -eq 0 ]
