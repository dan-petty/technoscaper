#!/usr/bin/env bash
# Pictures of the page, from a Playwright server with a GPU or from the local Playwright image. Prints console errors.
# Needs Linux, npm and Podman (the first run downloads the image, 3 GB on disk); with a server: kubectl in place of Podman.
# usage: tools/shot.sh OUTDIR name1 'scene=assembly&part=repeater&style=manual&explode=.7' [name2 'query2' ...]
# env: SIZE=1400x900  DPR=1  EVAL='js to run in the page before each shot (window.app is the app)'  JS_ONLY=1 prints the EVAL result and takes no shot
# LIVE=1 runs the page as a visitor sees it, with movement and live readings
# PX=7e6 draws at full supersampling for a final check; the default 2.2e6 is about three times faster in software
# SHOT_IMAGE=<name> uses another Playwright image. SLOTS=2 limits the browsers on this machine; each one gets four cores.
# query keys: scene, style, part, explode 0..1, az (degrees, 45 is the default view), zoom, labels=0, ui=0
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd); out=$(realpath -m "$1"); shift; mkdir -p "$out"; tmp=$(mktemp -d); chmod 777 "$tmp"; trap 'rm -rf "$tmp"' EXIT
# three.js comes from a local copy of the pinned version, so a shot does not depend on the CDN.
ver=$(grep -o 'three@[0-9.]*' "$root/index.html" | head -1); lib=${XDG_CACHE_HOME:-$HOME/.cache}/technoscaper/$ver
if [ ! -d "$lib/build" ]; then mkdir -p "$lib" && (cd "$lib" && npm pack --silent "$ver" >/dev/null && tar xzf three-*.tgz --strip-components=1); fi
# A Playwright server with a GPU draws a moving picture about a hundred times faster: SHOT_BROWSER=<namespace>/<deployment> in the
# environment or in .local/shot.env (not in git). The deployment runs `playwright launch-server` on port 3000 and logs its address.
[ -z "${SHOT_BROWSER:-}" ] && [ -f "$root/.local/shot.env" ] && . "$root/.local/shot.env"
[ "${SHOT_BROWSER:-}" = local ] && SHOT_BROWSER= # draw on this machine, for example while the server is off
if [ -n "${SHOT_BROWSER:-}" ]; then
  space=${SHOT_BROWSER%/*}; name=${SHOT_BROWSER#*/}; use=$(kubectl -n "$space" get deploy "$name" -o jsonpath='{.spec.template.spec.containers[0].image}' | sed -n 's/.*:v\([0-9.]*\).*/\1/p') # the client has the release of the server
  client=${XDG_CACHE_HOME:-$HOME/.cache}/technoscaper/playwright-core@$use; if [ ! -f "$client/index.mjs" ]; then mkdir -p "$client" && (cd "$client" && npm pack --silent "playwright-core@$use" >/dev/null && tar xzf playwright-core-*.tgz --strip-components=1); fi
  door=$((20000 + $$ % 10000)); kubectl -n "$space" port-forward "deploy/$name" "$door:3000" >"$tmp/door" 2>&1 & forward=$!; trap 'kill $forward 2>/dev/null; rm -rf "$tmp"' EXIT
  for _ in $(seq 50); do grep -q Forwarding "$tmp/door" && break; sleep .1; done; way=$(kubectl -n "$space" logs "deploy/$name" --tail=1 | sed 's|.*/||')
  SIZE="${SIZE:-1400x900}" DPR="${DPR:-1}" PX="${PX:-7e6}" OUT="$out" VENDOR="$lib" PLAYWRIGHT="$client" BROWSER_WS="ws://127.0.0.1:$door/$way" timeout 100 node "$root/tools/shot.mjs" "$@" || echo "stopped with exit $?"; exit 0
fi
# One browser is started for each group of shots, and up to JOBS groups run at the same time.
jobs=${JOBS:-3}; args=("$@"); pairs=$(( ${#args[@]} / 2 )); (( jobs > pairs )) && jobs=$pairs
# At most SLOTS browsers run on this machine, over all callers, each on its own four cores, so parallel work
# does not overload it. SLOT=3 waits for that one slot only: a reserved place for a caller that must not queue.
cores=$(nproc); slots=${SLOTS:-$(( cores >= 12 ? 3 : cores >= 8 ? 2 : 1 ))}; first=${SLOT:-0}; last=${SLOT:-$((slots - 1))}; locks=${TMPDIR:-/tmp}/technoscaper-shot; mkdir -p "$locks"
slot() { while :; do for ((s = first; s <= last; s++)); do exec 9>"$locks/$s"; flock -n 9 && return; done; sleep .3; done; }
one() ( slot; podman run --rm --init -e SIZE="${SIZE:-1400x900}" -e DPR="${DPR:-1}" -e EVAL="${EVAL:-}" -e JS_ONLY="${JS_ONLY:-}" -e LIVE="${LIVE:-}" -e PX="${PX:-}" -e VENDOR=/three -v "$lib":/three:ro -v "$root":/w:ro -v "$tmp":/out:Z "${SHOT_IMAGE:-mcr.microsoft.com/playwright:v1.65.1-noble}" timeout 100 nice -n 10 taskset -c $((s * 4))-$((s * 4 + 3 < cores ? s * 4 + 3 : cores - 1)) node /w/tools/shot.mjs "$@" || true )
for ((j = 0; j < jobs; j++)); do set --; for ((i = j; i < pairs; i += jobs)); do set -- "$@" "${args[2*i]}" "${args[2*i+1]}"; done; one "$@" & done; wait
find "$tmp" -name '*.png' -exec mv {} "$out"/ \;
