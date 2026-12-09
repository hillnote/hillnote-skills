#!/usr/bin/env bash
# Build the ZIP to upload at platform.openai.com/plugins (ChatGPT and Codex).
#   ./scripts/package-openai.sh [out.zip]
# OpenAI reads the root plugin.json (extensions.com.openai) and mcp.json, so the
# other hosts' manifests and the Claude-style .mcp.json stay out of the archive.
set -euo pipefail

cd "$(dirname "$0")/.."

out="${1:-dist/hillnote-openai.zip}"
plugin="plugins/hillnote"

stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

cp "$plugin/plugin.json" "$plugin/mcp.json" "$plugin/README.md" "$plugin/LICENSE" "$stage/"
cp -RL "$plugin/assets" "$stage/assets"
cp -RL "$plugin/skills" "$stage/skills"
find "$stage" -name '.DS_Store' -delete

mkdir -p "$(dirname "$out")"
out_abs="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
rm -f "$out_abs"
(cd "$stage" && zip -qrX "$out_abs" plugin.json mcp.json README.md LICENSE assets skills)

echo "Wrote $out"
