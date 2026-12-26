#!/usr/bin/env bash
# The help tool's own test.
#   P98: an article that marks a missing element must fail the build, and say which marker.
#   P171: each picture records what it was taken from; a changed screen lists its pictures as out of date, never fails
#   --check, and --shots --only-stale retakes only those; the fingerprint is the one the decision defines.
set -uo pipefail
cd "$(dirname "$0")"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
fail() { echo "✗ $1"; [ -n "${2:-}" ] && echo "$2"; exit 1; }

# P98: a missing marker fails and is named
out="$(node ../build.js --shots --articles articles --out "$tmp/broken" --data "$tmp/broken/data.js" 2>&1)"; code=$?
[ "$code" = 0 ] && fail "a missing marker did not fail the build"
grep -qF 'marker 2 "main button:has-text("A button that was removed")" matches nothing' <<<"$out" || fail "the failure does not name the missing marker:" "$out"
grep -q 'marker 1' <<<"$out" && fail "marker 1 exists but was reported:" "$out"
echo "✓ a missing marker fails the build and is named (P98)"

# P171: a repository whose web app has module folders: users and trash, and the shared folders
repo="$tmp/repo"; out1="$tmp/out"
mkdir -p "$repo/web/src/modules/users/pages" "$repo/web/src/modules/users/tests" "$repo/web/src/modules/trash" "$repo/web/src/modules/roles" "$repo/web/src/components/ui" "$repo/web/src/app/styles" "$repo/web/src/app/frame" "$repo/web/src/app/i18n"
printf "export const routes = [{ path: 'users', name: 'users' }, { path: 'users/:uuid', name: 'user' }]\n" > "$repo/web/src/modules/users/routes.ts"
printf '<template>Users</template>\r\n' > "$repo/web/src/modules/users/pages/UsersPage.vue"
printf 'test\n' > "$repo/web/src/modules/users/tests/users.test.ts"
printf "export const routes = [{ path: 'trash', name: 'trash' }]\n" > "$repo/web/src/modules/trash/routes.ts"
printf "export const routes = [{ path: 'roles', name: 'roles' }]\n" > "$repo/web/src/modules/roles/routes.ts"
printf 'button\n' > "$repo/web/src/components/ui/Button.vue"
printf 'body{}\n' > "$repo/web/src/app/styles/base.css"
printf 'frame\n' > "$repo/web/src/app/frame/OrgLayout.vue"
printf 'words\n' > "$repo/web/src/app/i18n/words.ts"
run() { node ../build.js --articles pictures --out "$out1" --data "$out1/data.js" --src-root "$repo" "$@" 2>&1; }

out="$(run --shots)" || fail "--shots failed:" "$out"
m="$out1/shots/index.json"
[ -f "$out1/shots/two-pictures-1__desktop.png" ] && [ -f "$out1/shots/two-pictures-2__desktop.png" ] || fail "--shots did not take both pictures:" "$out"
entry="$(node -e 'const m=require(process.argv[1]);console.log(JSON.stringify(m.shots["two-pictures-1__desktop.png"]))' "$m")"
for want in '"route":"users"' '"app":"web"' '"sources":["web/src/modules/users","web/src/components","web/src/app/frame","web/src/app/styles"]' "\"commit\":\"$(git rev-parse HEAD)\""; do
  grep -qF "$want" <<<"$entry" || fail "the manifest entry lacks $want:" "$entry"
done
# the fingerprint, computed the way P171 defines it, by other tools: sha256sum over "<sha256>  <path>" lines in byte order,
# CRLF read as LF, tests and dotfiles left out
fp="sha256:$(cd "$repo" && find web/src/modules/users web/src/components web/src/app/frame web/src/app/styles -type f ! -path '*/tests/*' ! -name '.*' | LC_ALL=C sort | while read -r f; do printf '%s  %s\n' "$(sed 's/\r$//' "$f" | sha256sum | cut -c1-64)" "$f"; done | sha256sum | cut -c1-64)"
grep -qF "\"fingerprint\":\"$fp\"" <<<"$entry" || fail "the fingerprint is not the one P171 defines ($fp):" "$entry"
out="$(run --stale)"; grep -qF 'Every help picture is up to date' <<<"$out" || fail "fresh pictures were listed:" "$out"
echo "✓ each picture records its route, app, sources, fingerprint and commit, as P171 defines them"

# a change to a file the roles screen draws with leaves both pictures current; a change to the users page makes picture 1 stale
printf 'changed\n' >> "$repo/web/src/modules/roles/routes.ts"
printf 'changed\n' >> "$repo/web/src/modules/users/tests/users.test.ts"
out="$(run --stale)"; grep -qF 'Every help picture is up to date' <<<"$out" || fail "a change to another module or a test made a picture stale:" "$out"
printf '<template>All users</template>\n' > "$repo/web/src/modules/users/pages/UsersPage.vue"
rm "$out1/shots/two-pictures-2__desktop.png"; touch "$out1/shots/gone-1__desktop.png"
out="$(run --stale)"; code=$?
[ "$code" = 0 ] || fail "--stale failed" "$out"
grep -qE 'stale +two-pictures-1__desktop.png +\(users, web\) its screen changed' <<<"$out" || fail "a changed screen's picture is not listed as out of date:" "$out"
grep -qE 'missing +two-pictures-2__desktop.png' <<<"$out" || fail "a missing picture is not listed:" "$out"
grep -qE 'unused +gone-1__desktop.png' <<<"$out" || fail "an unused picture is not listed:" "$out"
out="$(run --check)" || fail "--check failed on pictures out of date (P171: it reports, never fails):" "$out"
grep -qF 'stale    two-pictures-1__desktop.png' <<<"$out" || fail "--check does not list the picture out of date:" "$out"
echo "✓ a changed screen, a missing and an unused picture are listed, and --check still passes"

out="$(run --shots --only-stale)" || fail "--shots --only-stale failed:" "$out"
grep -qF 'shot shots/two-pictures-1__desktop.png' <<<"$out" && grep -qF 'shot shots/two-pictures-2__desktop.png' <<<"$out" || fail "--only-stale did not retake the stale and the missing picture:" "$out"
[ "$(grep -c '^shot ' <<<"$out")" = 2 ] || fail "--only-stale retook more than the listed pictures:" "$out"
[ -e "$out1/shots/gone-1__desktop.png" ] && fail "the unused picture was not removed"
out="$(run --stale)"; grep -qF 'Every help picture is up to date' <<<"$out" || fail "after --only-stale, pictures are still listed:" "$out"
echo "✓ --shots --only-stale retakes only the listed pictures and removes the unused (P171)"
