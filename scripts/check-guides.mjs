#!/usr/bin/env node
/**
 * Checks every file in guides/ against the rules in CONTRIBUTING.md.
 *
 *   node scripts/check-guides.mjs
 *
 * Runs on every pull request. Errors fail the check, warnings do not.
 * The NexLink Core website runs its own safety check before importing a guide,
 * so keep the link, image and HTML rules in step with its sync-mod-guides.mjs.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PATH_RE = /^guides\/path-of-titans\/[a-z0-9]+(-[a-z0-9]+)*\/path-of-titans-[a-z0-9]+(-[a-z0-9]+)*\.md$/;
const MODDER_RE = /^guides\/path-of-titans\/modders\/[a-z0-9]+(-[a-z0-9]+)*\.md$/;
const IMAGE_HOSTS = ['web-cdn.alderongames.com', 'i.postimg.cc', 'imagebin.nexlinkservers.com'];
const ALLOWED_TAG = /<\/?(ins|br|kbd|sub|sup|b|i|u|em|strong|del)\s*\/?>/gi;
const WEBHOOK = /discord(app)?\.com\/api\/(v\d+\/)?webhooks\/\d{15,}\//i;

export function checkPath(file) {
  if (file.startsWith('guides/path-of-titans/modders/')) {
    if (MODDER_RE.test(file)) return null;
    return 'Modder pages must be saved as guides/path-of-titans/modders/<modder-name>.md, using lowercase letters, numbers and hyphens.';
  }
  if (PATH_RE.test(file)) return null;
  return 'Guides must be saved as guides/path-of-titans/<category>/path-of-titans-<mod-name>.md, using lowercase letters, numbers and hyphens.';
}

function checkText(line) {
  const text = line.replace(/(`+).*?\1/g, '').replace(/<https?:\/\/[^\s<>]+>/gi, '');
  const found = [];
  if (/<[a-z/!?]/i.test(text.replace(ALLOWED_TAG, ''))) {
    found.push('HTML is not allowed here. If this is a placeholder such as <player>, put it in `backticks`.');
  }
  for (const [, bang, url] of text.matchAll(/(!?)\[[^\]]*\]\(\s*<?([^)\s>]*)/g)) {
    if (bang) {
      const host = url.match(/^https:\/\/([^/]+)\//i)?.[1].toLowerCase();
      if (!IMAGE_HOSTS.includes(host)) found.push(`Image links must start with https:// and be hosted on one of: ${IMAGE_HOSTS.join(', ')}.`);
    } else if (!/^(https?:\/\/|mailto:|#)/i.test(url)) {
      found.push('Links must be full web addresses (https://...) or point to a heading on the same page (#heading).');
    }
  }
  if (/^\s*:::/.test(text)) found.push('Use "> [!NOTE]" for note boxes instead of ":::".');
  return found;
}

/** @returns {{level: 'error'|'warning', line: number, message: string}[]} */
export function checkGuide(source) {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  const problems = [];
  const add = (level, i, message) => problems.push({ level, line: i + 1, message });

  if (lines[0].trim() === '---') {
    add('error', 0, 'Remove the "---" block at the top. The website adds its own page details.');
    return problems;
  }
  if (!/^# \S/.test(lines[0])) add('error', 0, 'The first line must be the guide title, such as "# My Mod".');

  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (WEBHOOK.test(line)) add('error', i, 'This looks like a real Discord webhook. Delete it in Discord, then use a placeholder here.');

    const mark = line.match(/^\s*(`{3,}|~{3,})\s*(.*)$/);
    if (fence) {
      if (mark && mark[1][0] === fence.mark[0] && mark[1].length >= fence.mark.length && !mark[2]) fence = null;
      else if (/[“”‘’]/.test(line)) add('error', i, 'Curly quotes break config files. Use straight quotes (" or \') in code blocks.');
      continue;
    }
    if (mark && !mark[2].includes('`')) {
      fence = { mark: mark[1], line: i };
      if (!mark[2]) add('warning', i, 'Add a language after the opening ```, such as ```ini for Game.ini settings.');
      continue;
    }

    if (i > 0 && /^# /.test(line)) add('error', i, 'Use only one title (#). Use ## or ### for the other headings.');

    const box = line.match(/^>\s*\[!(\w+)\]\s*(.*)$/);
    if (box) {
      const body = [];
      while (lines[i + 1 + body.length]?.startsWith('>')) body.push(lines[i + 1 + body.length].replace(/^>\s?/, ''));
      if (!/^(NOTE|TIP|IMPORTANT|WARNING|CAUTION)$/.test(box[1]) || box[2]) {
        add('error', i, 'Note boxes must start with exactly [!NOTE], [!TIP], [!IMPORTANT], [!WARNING] or [!CAUTION] on its own line.');
      } else if (!body.length || body.some((l) => !l.trim() || /^\s*([-*+]\s|\d+[.)]\s|#|>|```|~~~|\|)/.test(l))) {
        add('error', i, 'Note boxes can only hold one paragraph of text, with no lists, headings or code blocks.');
      }
    }
    for (const message of checkText(line)) add('error', i, message);
  }
  if (fence) add('error', fence.line, 'This code block is never closed. Add ``` on its own line after it.');
  return problems;
}

/** A GitHub annotation, escaped so text from a guide cannot add commands. */
export function annotation(file, { level, line, message }) {
  const esc = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  const name = esc(file).replace(/:/g, '%3A').replace(/,/g, '%2C');
  return `::${level} file=${name},line=${line}::${esc(message)}`;
}

async function main() {
  const entries = await readdir(path.join(ROOT, 'guides'), { recursive: true, withFileTypes: true });
  const files = entries
    .filter((e) => !e.isDirectory())
    .map((e) => ({ entry: e, file: path.relative(ROOT, path.join(e.parentPath, e.name)).split(path.sep).join('/') }));
  let errors = 0;
  for (const { entry, file } of files) {
    const badPath = entry.isFile() ? checkPath(file) : 'Only normal files are allowed in guides/.';
    const problems = badPath
      ? [{ level: 'error', line: 1, message: badPath }]
      : checkGuide(await readFile(path.join(ROOT, file), 'utf8'));
    for (const p of problems) {
      if (p.level === 'error') errors++;
      console.log(process.env.GITHUB_ACTIONS ? annotation(file, p) : `${p.level}: ${file}:${p.line} ${p.message}`);
    }
  }
  console.log(`Checked ${files.length} guide(s), found ${errors} error(s).`);
  if (errors) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
