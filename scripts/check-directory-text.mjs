#!/usr/bin/env node
// Checks the Claude directory plugin's text the way the directory's policy
// review does, so a refusal shows up here before a push.
//
//   node scripts/check-directory-text.mjs [file-or-folder ...]
//
// With no arguments it checks claude-directory/hillnote. Before the organization
// was Verified (December 2026) the review refused, by matching words: commands
// and install steps, package-manager names, $VARIABLES and ${...}, web addresses
// (bare domains and email addresses too), names of settings, credentials, hook or
// agent files, CLI options, HTML character codes, code that looks like an
// address (window.top), links that aren't a plain [text](target), and any image
// or font except the listing icon. Web addresses may stay only in the manifest's
// link fields and the MCP config's url.
//
// Now that it is Verified, the skill also covers the `hillnote` command, but only
// in COMMAND_FILES, and only what COMMAND_RULES lists. Everything else stays as
// strict as before: it keeps the review short, and the other guides are shared
// with the ChatGPT package, which is Cloud MCP only.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DIRECTORY_DIR = 'claude-directory/hillnote';

// The Cloud MCP server's tools. A backticked snake_case name in the skill must
// be one of these, so the skill never names a tool the connector lacks.
export const REMOTE_TOOLS = new Set(`
get_slides_story_guide get_slides_visual_guide get_moodboard_guide get_html_tool_guide
list_workspaces list_collaborators read_registry read_document read_moodboard search_documents
list_recipes get_recipe get_recipe_documents find_databases get_database_config get_database_rows
query_database_rows find_sheets get_sheet query_sheet_rows list_libraries get_library_map
get_library_outline search_library get_library_section list_playbooks read_playbook create_playbook
update_playbook list_html_tools get_html_tool read_html_file add_document rename_document
move_document delete_document insert_content delete_content replace_content create_recipe
update_recipe add_moodboard_items draw_on_moodboard update_moodboard_items remove_moodboard_items
clear_moodboard save_database_config create_database delete_database add_rows update_rows
delete_rows add_column update_column delete_column create_view add_sheet_rows update_sheet_rows
delete_sheet_rows create_sheet add_html_tool attach_tool_sheet attach_tool_database add_tool_view
write_html_file replace_in_html_file show_document show_table show_moodboard render_document
render_moodboard get_asset_urls get_inbox update_inbox_item list_comments add_comment
list_channel_messages post_channel_message
`.trim().split(/\s+/));
// snake_case words in backticks that are values, not tools.
const NOT_TOOLS = new Set(['read_write', 'multi_select', 'not_equals', 'when_user_asks_about', 'override_instructions', 'required_documents', 'optional_documents', 'output_format']);

const TLDS = 'com|net|org|io|dev|ai|app|co|so|me|sh|gg|xyz|cloud|tech|site|page|run|us|uk|in|ly|to|tv|fm|gl|ws|info|biz|link|email';
const RULES = [
  [/[a-z][a-z0-9+.-]*:\/\//i, 'web address'],
  [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, 'email address'],
  [new RegExp(`\\b[a-z0-9-]+(\\.[a-z0-9-]+)*\\.(${TLDS})\\b`, 'i'), 'bare domain'],
  [/\$\{|\$[A-Za-z_][A-Za-z0-9_]*/, 'variable ($NAME or ${...})'],
  [/\b(window|globalThis|location|navigator|localStorage|sessionStorage|process)\.[a-z]/i, 'code that looks like an address'],
  [/\bdocument\.[a-z]+\(/i, 'code that looks like an address'],
  [/&#?[a-z0-9]+;/i, 'HTML character code'],
  [/(^|[\s`("'[])--?-?[a-z][a-z-]*/i, 'command-line option (or CSS variable)'],
  [/\b(npm|npx|pnpm|yarn|pip3?|pipx|uvx?|brew|curl|wget|sudo|chmod|bash|zsh|powershell|docker|homebrew)\b/i, 'command or package manager'],
  [/```\s*(sh|bash|zsh|shell|console|powershell|ps1|cmd|bat)\b/i, 'shell code block'],
  [/`hillnote\s|\bhillnote (status|view|doc|db|guide|open|say|app|raw|lib|schedule|automation)\b/, 'hillnote command'],
  [/\b(claude|codex|gemini|cursor)\s+(mcp|plugin|exec|-p\b)/i, 'agent command'],
  [/\b(tokens?|credentials?|passwords?|secrets?|api[ _-]?keys?|oauth|bearer)\b/i, 'credentials word'],
  [/\b(settings|config)\.(json|ya?ml|toml)\b|\bsettings\b/i, 'settings word'],
  [/\bhooks?\b|SessionStart|PreToolUse|PostToolUse|UserPromptSubmit|allowedTools/i, 'hook word'],
  [/\b(CLAUDE|AGENTS?|GEMINI)\.md\b|\.mcp\.json|\bmcp\.json|\.env\b/i, 'settings or agent file name'],
  [/\]\([^)]*\s[^)]*\)|<[a-z]+:[^>]*>|\]\[[^\]]*\]/i, 'link that is not a plain [text](target)'],
];
// The files that may teach the `hillnote` command, and the rules that relaxes.
const COMMAND_FILES = new Set([
  `${DIRECTORY_DIR}/skills/hillnote/SKILL.md`,
  `${DIRECTORY_DIR}/skills/hillnote/references/command-line.md`,
]);
const COMMAND_RULES = new Set(['command-line option (or CSS variable)', 'hillnote command']);
// The one place in the app these files send people to.
const APP_PLACE = 'Settings → Connections';
const IMAGE_OR_FONT = /\.(png|jpe?g|gif|webp|ico|svg|bmp|tiff?|avif|ttf|otf|woff2?|eot)$/i;

// Manifest link fields may hold addresses.
const LINK_FIELDS = new Set(['homepage', 'repository', 'url', 'documentationUrl', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl']);

function* files(p) {
  if (statSync(p).isDirectory()) {
    for (const name of readdirSync(p)) if (name !== '.DS_Store') yield* files(join(p, name));
  } else yield p;
}

function jsonProblems(file, text) {
  const out = [];
  let j;
  try { j = JSON.parse(text); } catch (e) { return [`${file}: invalid JSON (${e.message})`]; }
  (function walk(v, path) {
    if (typeof v === 'string') {
      const key = path[path.length - 1];
      if (LINK_FIELDS.has(key)) return;
      for (const [re, what] of RULES) if (re.test(v)) out.push(`${file} ${path.join('.')}: ${what}: ${v.slice(0, 80)}`);
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        for (const [re, what] of RULES) if (re.test(k)) out.push(`${file} key "${k}": ${what}`);
        walk(x, [...path, k]);
      }
    }
  })(j, []);
  return out;
}

function textProblems(file, text) {
  const out = [];
  let inFence = false;
  const command = COMMAND_FILES.has(file);
  text.split('\n').forEach((raw, i) => {
    const line = command ? raw.replaceAll(APP_PLACE, '') : raw;
    if (/^\s*```/.test(line)) inFence = !inFence;
    for (const [re, what] of RULES) {
      if (command && COMMAND_RULES.has(what)) continue;
      const m = line.match(re);
      if (m) out.push(`${file}:${i + 1}: ${what}: "${m[0].trim()}" in ${line.trim().slice(0, 90)}`);
    }
    for (const m of line.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) {
      if (!REMOTE_TOOLS.has(m[1]) && !NOT_TOOLS.has(m[1])) out.push(`${file}:${i + 1}: \`${m[1]}\` is not a Cloud MCP tool`);
    }
  });
  if (inFence) out.push(`${file}: unclosed code fence`);
  return out;
}

// The listing icon is the one image the directory asks for: a square PNG at
// .claude-plugin/icon.png, 512 to 2048 px a side, under 2 MB, named by the
// manifest's `icon`. The directory takes it only the first time the plugin is
// saved or submitted; changing it later doesn't change the listing.
const LISTING_ICON = '.claude-plugin/icon.png';
function iconProblems(rel, b) {
  if (b.length < 24 || b.toString('latin1', 1, 4) !== 'PNG') return [`${rel}: not a PNG`];
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  const out = [];
  if (w !== h) out.push(`${rel}: ${w}×${h}, must be square`);
  if (w < 512 || w > 2048) out.push(`${rel}: ${w} px a side, must be 512 to 2048`);
  if (b.length >= 2 * 1024 * 1024) out.push(`${rel}: ${b.length} bytes, must be under 2 MB`);
  return out;
}

export function checkDirectoryText(targets = [DIRECTORY_DIR]) {
  const problems = [];
  for (const t of targets) {
    const p = join(ROOT, t);
    if (!existsSync(p)) { problems.push(`${t}: missing`); continue; }
    for (const f of files(p)) {
      const rel = relative(ROOT, f);
      if (IMAGE_OR_FONT.test(f)) {
        if (relative(p, f) === LISTING_ICON) problems.push(...iconProblems(rel, readFileSync(f)));
        else problems.push(`${rel}: the only image allowed is the listing icon at ${LISTING_ICON}`);
        continue;
      }
      if (basename(f) === 'LICENSE') continue; // may keep addresses
      const text = readFileSync(f, 'utf8');
      problems.push(...(f.endsWith('.json') ? jsonProblems(rel, text) : textProblems(rel, text)));
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const problems = checkDirectoryText(args.length ? args : undefined);
  if (problems.length) {
    console.error(`✗ ${problems.length} problem(s):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log('✓ directory text check passed');
}
