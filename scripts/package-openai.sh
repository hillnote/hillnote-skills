#!/usr/bin/env bash
# Build the ZIP to upload at platform.openai.com/plugins (ChatGPT and Codex).
#   ./scripts/package-openai.sh [out.zip]
# The package is openai/hillnote (manifest with the directory listing and review
# fields, mcp.json with OpenAI's sign-in settings, the icon, a README) plus the
# skill: its own Cloud-MCP-only SKILL.md, and the guides it shares with
# claude-directory/hillnote, without the one for the `hillnote` command (ChatGPT
# reaches Hillnote only through Cloud MCP).
set -euo pipefail

cd "$(dirname "$0")/.."

out="${1:-dist/hillnote-openai.zip}"
openai="openai/hillnote"
cloud="claude-directory/hillnote"

stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

cp "$openai/plugin.json" "$openai/mcp.json" "$openai/README.md" "$cloud/LICENSE" "$stage/"
cp -RL "$openai/assets" "$stage/assets"
cp -RL "$cloud/skills" "$stage/skills"
rm "$stage/skills/hillnote/references/command-line.md"
cp "$openai/skills/hillnote/SKILL.md" "$stage/skills/hillnote/SKILL.md"
find "$stage" -name '.DS_Store' -delete

mkdir -p "$(dirname "$out")"
out_abs="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
rm -f "$out_abs"
(cd "$stage" && zip -qrX "$out_abs" plugin.json mcp.json README.md LICENSE assets skills)

echo "Wrote $out"
