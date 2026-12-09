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
cp -RL openai/hillnote/assets "$stage/assets"
cp -RL "$plugin/skills" "$stage/skills"
find "$stage" -name '.DS_Store' -delete

# The icon lives outside plugins/hillnote: until the organization is Verified,
# the Claude directory refuses any image in the plugin folder. So the logo
# fields are added here, in the ZIP's plugin.json only.
node -e '
const fs = require("fs"); const f = process.argv[1];
const j = JSON.parse(fs.readFileSync(f, "utf8"));
Object.assign(j.extensions["com.openai"].interface, {
  logo: "./assets/icon.png", composerIcon: "./assets/icon.png",
  logoDark: "./assets/icon.png", composerIconDark: "./assets/icon.png",
});
fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n");
' "$stage/plugin.json"

# OpenAI's sign-in settings live only in the ZIP: the Claude directory refuses an
# mcp.json with an oauth block inside the plugin folder (only a remote server's
# type + https url may be there). baseScopes asks for read & write; without it
# the server grants read-only.
node -e '
const fs = require("fs"); const f = process.argv[1];
const j = JSON.parse(fs.readFileSync(f, "utf8"));
j.mcpServers.hillnote.extensions = { "com.openai": { auth: { type: "oauth", client: { mode: "dcr" }, baseScopes: ["read_write"] } } };
fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n");
' "$stage/mcp.json"

mkdir -p "$(dirname "$out")"
out_abs="$(cd "$(dirname "$out")" && pwd)/$(basename "$out")"
rm -f "$out_abs"
(cd "$stage" && zip -qrX "$out_abs" plugin.json mcp.json README.md LICENSE assets skills)

echo "Wrote $out"
