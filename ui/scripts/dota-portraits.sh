#!/usr/bin/env bash
# Dota hero portraits from Steam's CDN, as 256×144 WebP in public/heroes/dota.
# Pass hero names (antimage, sand_king, …), or none for every hero OpenDota lists.
# Needs curl, jq and cwebp (brew install jq webp). Rerun when Valve adds a hero.
set -euo pipefail

cd "$(dirname "$0")/.."
out=public/heroes/dota
cdn=https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

if [ $# -gt 0 ]; then
  names=("$@")
else
  # OpenDota names them npc_dota_hero_<name>; the CDN files are <name>.png.
  names=($(curl -fsS https://api.opendota.com/api/heroes | jq -r '.[].name | sub("^npc_dota_hero_"; "")'))
fi

mkdir -p "$out"
for name in "${names[@]}"; do
  [[ $name =~ ^[a-z0-9_]+$ ]] || { echo "skipping odd name: $name" >&2; continue; }
  curl -fsS "$cdn/$name.png" -o "$tmp/$name.png"
  cwebp -quiet -q 82 -metadata none "$tmp/$name.png" -o "$out/$name.webp"
  echo "$out/$name.webp"
done
