#!/usr/bin/env bash
# Lanternwood Tales build: concatenates the modules into game.js, then wraps it with a_head.html.
# Usage (any directory):  bash src/build.sh
# Output: game/lanternwood-tales.html  (src/game.js is a temporary file and is not committed)
set -e
cd "$(dirname "$0")"
MODS="b_data c1_art_char c2_art_mobs c3_art_world c4_art_icons d_audio e_world e2_light f_player g1_mobs g2_combat g3_newskills h1_ui h2_ui h3_ui h4_dev h5_depths i_main"
: > game.js
for m in $MODS; do cat "$m.js" >> game.js; echo >> game.js; done
if command -v node >/dev/null 2>&1; then node --check game.js && echo "syntax OK"; else echo "node not found: syntax check skipped"; fi
mkdir -p ../game
{ cat a_head.html; echo "<script>"; cat game.js; echo "</script>"; } > ../game/lanternwood-tales.html
ls -l game.js ../game/lanternwood-tales.html
