#!/usr/bin/env bash
# The help tool's own test.
#   P98: an article that marks a missing element must fail the build, and say which marker.
#   P171: each picture records what it was taken from; a changed screen lists its pictures as out of date, never fails
#   --check, and --shots --only-stale retakes only those; the fingerprint is the one the decision defines. A changed shared
#   part lists nothing and is said in one line; an article, one picture or a module is retaken alone.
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

# P171: a repository whose web app has module folders: users and trash, and the shared folders, in git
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
g() { git -C "$repo" -c user.name=test -c user.email=test@example.com -c commit.gpgsign=false "$@"; }
g init -q && g add -A && g commit -qm start || fail "the test's repository could not be made"
arts=pictures
run() { node ../build.js --articles "$arts" --out "$out1" --data "$out1/data.js" --src-root "$repo" "$@" 2>&1; }

out="$(run --shots)" || fail "--shots failed:" "$out"
m="$out1/shots/index.json"
[ -f "$out1/shots/two-pictures-1__desktop.png" ] && [ -f "$out1/shots/two-pictures-2__desktop.png" ] || fail "--shots did not take both pictures:" "$out"
entry="$(node -e 'const m=require(process.argv[1]);console.log(JSON.stringify(m.shots["two-pictures-1__desktop.png"]))' "$m")"
for want in '"route":"users"' '"app":"web"' '"sources":["web/src/modules/users"]' "\"commit\":\"$(g rev-parse HEAD)\""; do
  grep -qF "$want" <<<"$entry" || fail "the manifest entry lacks $want:" "$entry"
done
# the fingerprint, computed the way P171 defines it, by other tools: sha256sum over "<sha256 of what the file draws>  <path>"
# lines in byte order, CRLF read as LF, tests and dotfiles left out. What each file draws is written out here.
line() { printf '%s  %s\n' "$(printf "$2" | sha256sum | cut -c1-64)" "$1"; }
fp="sha256:$({ line web/src/modules/users/pages/UsersPage.vue '\n<template>Users</template>'; line web/src/modules/users/routes.ts 'users\nusers\nusers/:uuid\nuser'; } | sha256sum | cut -c1-64)"
grep -qF "\"fingerprint\":\"$fp\"" <<<"$entry" || fail "the fingerprint is not the one P171 defines ($fp):" "$entry"
out="$(run --stale)"; grep -qF 'Every help picture is up to date' <<<"$out" || fail "fresh pictures were listed:" "$out"
echo "✓ each picture records its route, app, sources, fingerprint and commit, as P171 defines them"

# a change to a screen's logic, imports, comments or spacing lists nothing; a text in its script does. A manifest of whole-file
# fingerprints is brought up to date from each entry's own commit
page="$repo/web/src/modules/users/pages/UsersPage.vue"; cp "$page" "$tmp/page"
printf "<script setup lang=\"ts\" generic=\"T extends A<string>\">\nimport { save } from '@/save'\nconst cols = ['Name', \`At \${place('x')}\`]\n</script>\n<template>\n  <Table :cols=\"cols\" @open=\"go\" />\n</template>\n" > "$page"
run --only two-pictures-1 >/dev/null || fail "the page with a script was not taken"
g add -A; g commit -qm 'a script'; run --only two-pictures-1 >/dev/null
printf "<script setup lang=\"ts\" generic=\"T extends A<string>\">\n// it's new: 'not a text'\nimport { save } from '@/other'\nimport { quiet } from \"@/quiet\"\nconst cols = ['Name', \`At \${place('x')}\`]\nif (!/['\"]/.test(a) && b / c) save(quiet)\n</script>\n<template>\n  <!-- a table -->\n  <Table :cols=\"cols\" @open=\"quiet(go)\" />\n\n</template>\n" > "$page"
out="$(run --stale)"; grep -qF 'Every help picture is up to date' <<<"$out" || fail "a change to a screen's logic alone listed its picture:" "$out"
sed -i "s/'Name'/'Name', 'Phone'/" "$page"
out="$(run --stale)"; grep -qE 'stale +two-pictures-1__' <<<"$out" || fail "a new column in a script did not list its picture:" "$out"
sed -i "s/, 'Phone'//" "$page"; sed -i 's/"fingerprint": "sha256:/"fingerprint": "sha256:00/' "$m"
grep -qE 'stale +two-pictures-1__' <<<"$(run --stale)" || fail "a fingerprint of another definition was not listed"
out="$(run --new-fingerprints)" || fail "--new-fingerprints failed:" "$out"
out="$(run --stale)"; grep -qF 'Every help picture is up to date' <<<"$out" || fail "--new-fingerprints did not bring the manifest up to date:" "$out"
cp "$tmp/page" "$page"; run --only two-pictures-1 >/dev/null; g add -A; g commit -qm 'as it was'; run --shots >/dev/null
echo "✓ a change to a screen's logic alone lists nothing; new fingerprints are computed from each picture's own commit"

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

# a changed shared part lists no picture: one line names the folders, in --stale and --check, and never fails
grep -qF 'Shared parts changed since' <<<"$out" && fail "the shared line shows with no shared part changed:" "$out"
printf 'rounder\n' >> "$repo/web/src/components/ui/Button.vue"; printf 'wider\n' >> "$repo/web/src/app/frame/OrgLayout.vue"
for how in --stale --check; do
  out="$(run $how)" || fail "$how failed on a changed shared part:" "$out"
  grep -qF 'Every help picture is up to date' <<<"$out" || fail "a changed shared part listed pictures ($how):" "$out"
  [ "$(grep -cF "Shared parts changed since $(g rev-parse HEAD | cut -c1-7) (web/src/components, web/src/app/frame)" <<<"$out")" = 1 ] || fail "$how does not say which shared folders changed, in one line:" "$out"
done
mv "$repo/.git" "$repo/.git-away"
out="$(run --stale)" || fail "--stale failed without git:" "$out"
grep -qF 'Shared parts changed since' <<<"$out" && fail "the shared line shows without git:" "$out"
mv "$repo/.git-away" "$repo/.git"
echo "✓ a changed shared part lists nothing and is said in one line"

# retaken alone: one picture, a module's, an article's; every other entry stays as it was and nothing is removed
others() { node -e 'const m=require(process.argv[1]).shots;for(const f of Object.keys(m).sort())if(!f.startsWith(process.argv[2]))console.log(f,JSON.stringify(m[f]))' "$m" "$1"; }
took() { grep '^shot ' <<<"$out" | sed 's|^shot shots/||' | sort | tr '\n' ' '; }
g commit -qam 'shared parts'; touch "$out1/shots/gone-1__desktop.png"
rest="$(others two-pictures-2__)"
out="$(run --only two-pictures-2)" || fail "--only with one picture failed:" "$out"
[ "$(took)" = 'two-pictures-2__desktop.png ' ] || fail "--only two-pictures-2 did not retake just that picture:" "$out"
[ "$rest" = "$(others two-pictures-2__)" ] || fail "--only changed another picture's entry"
node -e 'const e=require(process.argv[1]).shots[process.argv[2]];process.exit(e.commit===process.argv[3]?0:1)' "$m" "two-pictures-2__desktop.png" "$(g rev-parse HEAD)" || fail "the retaken picture's entry does not say the new commit"
[ -e "$out1/shots/gone-1__desktop.png" ] || fail "--only removed an unused picture"
out="$(run --module users)" || fail "--module failed:" "$out"
[ "$(took)" = 'two-pictures-1__desktop.png ' ] || fail "--module users did not retake just that module's pictures:" "$out"
[ -e "$out1/shots/gone-1__desktop.png" ] || fail "--module removed an unused picture"
printf '<template>Everyone</template>\n' > "$repo/web/src/modules/users/pages/UsersPage.vue"
out="$(run --only two-pictures --only-stale)" || fail "--only with --only-stale failed:" "$out"
[ "$(took)" = 'two-pictures-1__desktop.png ' ] || fail "--only with --only-stale did not retake just the article's stale pictures:" "$out"
out="$(run --module trash --only-stale)" || fail "--module with --only-stale failed:" "$out"
[ -z "$(took)" ] || fail "--module with --only-stale retook a current picture:" "$out"
before="$(md5sum "$m")"
for wrong in '--only no-such-guide' '--only two-pictures,two-pictures-9' '--module no-such-module' '--only'; do
  out="$(run $wrong)" && fail "$wrong did not fail:" "$out"
  grep -qF -e "${wrong##*[ ,]}" <<<"$out" || fail "the failure does not name what was not found ($wrong):" "$out"
  [ -z "$(took)" ] || fail "$wrong took a picture:" "$out"
done
[ "$before" = "$(md5sum "$m")" ] || fail "a name not found changed the manifest"
# an article whose own id ends in a number wins over the picture of that number
arts="$tmp/articles"; cp -r pictures "$arts"
sed 's/^id: .*/id: two-pictures-2/' pictures/en/two-pictures.md > "$arts/en/two-pictures-2.md"
out="$(run --only two-pictures-2)" || fail "--only with an id that ends in a number failed:" "$out"
grep -q 'shots/two-pictures-2-1__' <<<"$out" && ! grep -q 'shots/two-pictures-2__' <<<"$out" || fail "the exact article id did not win:" "$out"
echo "✓ one picture, an article's or a module's are retaken alone, and a name not found fails (P171)"
