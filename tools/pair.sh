#!/usr/bin/env bash
# Draws a Mermaid text as a light and a dark picture, for a README or a preview card: Axonometric and Phosphor, 1200 x 630 pixels.
# usage: tools/pair.sh NAME.mmd [OUTDIR]
# Writes NAME-light.png, NAME-dark.png and NAME.sha256, the hash of the text, into the folder of the text or into OUTDIR.
# Later, `sha256sum --check NAME.sha256` in the folder of the text fails when the text changed after the pictures.
# It draws with tools/shot.sh and has the same needs. It writes nothing when the page cannot read the text.
set -euo pipefail
usage='usage: tools/pair.sh NAME.mmd [OUTDIR]'; [[ ${1:-} == *.mmd && -f $1 ]] || { echo "$usage" >&2; exit 2; }
root=$(cd "$(dirname "$0")/.." && pwd); text=$(realpath "$1"); name=$(basename "$text" .mmd); out=$(realpath -m "${2:-$(dirname "$text")}"); tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
code=$(node --input-type=module -e 'import fs from "node:fs"; const { pack } = await import(process.argv[1]); console.log(await pack(fs.readFileSync(process.argv[2], "utf8").trim()));' "$root/src/core/pako.js" "$text")
# The page draws its own example in place of a text that it cannot read, and says so beside the text. Labels have 13 px, so a smaller window at a larger scale makes them larger in the file.
look='document.getElementById("foot").style.display = "none"; [...document.querySelectorAll("#side [role=status]")].map(e => e.textContent.trim()).filter(Boolean).join(" ")'
SIZE=800x420 DPR=1.5 SHOT_BROWSER="${SHOT_BROWSER:-local}" EVAL="$look" "$root/tools/shot.sh" "$tmp" "$name-light" "ui=0#diagram-plate-$code" "$name-dark" "ui=0#diagram-phosphor-$code" >"$tmp/log" 2>&1 || true
for part in light dark; do
  if [[ ! -s $tmp/$name-$part.png ]]; then echo "No $part picture of $1. The browser stops after 100 seconds, so try again when the computer is less busy." >&2; grep -vE '^http|parallel_shader' "$tmp/log" >&2 || true; exit 1; fi
  says=$(sed -n "s/^$name-$part eval: //p" "$tmp/log"); if [[ $says != '""' ]]; then echo "The page cannot draw $1: $says" >&2; exit 1; fi
done
mkdir -p "$out"; mv "$tmp/$name-light.png" "$tmp/$name-dark.png" "$out"/; (cd "$(dirname "$text")" && sha256sum "$name.mmd") >"$out/$name.sha256"; printf '%s\n' "$out/$name-light.png" "$out/$name-dark.png" "$out/$name.sha256"
