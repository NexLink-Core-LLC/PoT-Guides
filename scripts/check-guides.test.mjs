import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { annotation, checkGuide, checkPath } from './check-guides.mjs';

const PATH = 'guides/path-of-titans/utility-mods/path-of-titans-my-mod.md';
const errors = (body) => checkGuide(`# My Mod\n\n${body}\n`).filter((p) => p.level === 'error');
const rejects = (body, pattern) => {
  const found = errors(body);
  assert.equal(found.length, 1, JSON.stringify(found));
  assert.match(found[0].message, pattern);
};

test('accepts a correctly placed and named guide', () => assert.equal(checkPath(PATH), null));

test('accepts modder pages, named after the modder', () => {
  assert.equal(checkPath('guides/path-of-titans/modders/ancient-gods.md'), null);
  assert.match(checkPath('guides/path-of-titans/modders/Ancient_Gods.md'), /modders\/<modder-name>/);
  assert.ok(checkPath('guides/path-of-titans/modders/ancient-gods/index.md'));
});

test('rejects misplaced or misnamed files', () => {
  for (const p of [
    'guides/path-of-titans/path-of-titans-my-mod.md',
    'guides/path-of-titans/Utility-Mods/path-of-titans-my-mod.md',
    'guides/path-of-titans/utility-mods/my-mod.md',
    'guides/path-of-titans/utility-mods/path-of-titans-My_Mod.md',
    'guides/path-of-titans/utility-mods/icon.png',
  ]) assert.ok(checkPath(p), p);
});

test('requires exactly one title, on the first line', () => {
  assert.match(checkGuide('Hello\n')[0].message, /title/);
  rejects('# Second title', /one title/);
  assert.deepEqual(errors('```ini\n# a comment\n```'), []);
});

test('rejects front matter', () => {
  assert.match(checkGuide('---\ntitle: x\n---\n# My Mod\n')[0].message, /---/);
});

test('rejects a code block that is never closed', () => rejects('```ini\nA=1', /never closed/));

test('warns, but does not fail, on a code block without a language', () => {
  const [p] = checkGuide('# My Mod\n\n```\nA=1\n```\n');
  assert.equal(p.level, 'warning');
  assert.equal(p.line, 3);
});

test('rejects curly quotes in config blocks only', () => {
  rejects('```ini\nA=“x”\n```', /curly/i);
  assert.deepEqual(errors('The “LPR Manager” object'), []);
});

test('rejects HTML but allows simple formatting tags and code', () => {
  rejects('<script>alert(1)</script>', /HTML/);
  rejects('<b onclick="x()">hi</b>', /HTML/);
  rejects('<!-- note -->', /HTML/);
  rejects('Use /kick <player>', /backticks/);
  assert.deepEqual(errors('<ins>**ok**</ins><br/> `/kick <player>` <https://example.com> 1 < 2'), []);
});

test('rejects unsafe or relative links', () => {
  rejects('[x](javascript:alert(1))', /link/i);
  rejects('[x](./other.md)', /link/i);
  assert.deepEqual(errors('[x](https://example.com) [y](#commands) `[z](nope)`'), []);
});

test('rejects images the website cannot load', () => {
  rejects('![x](https://example.com/a.png)', /image/i);
  assert.deepEqual(errors('![x](https://web-cdn.alderongames.com/a.png)'), []);
});

test('rejects a real Discord webhook but allows a placeholder', () => {
  rejects('```ini\nA="https://discord.com/api/webhooks/123456789012345678/abcDEF"\n```', /webhook/i);
  assert.deepEqual(errors('```ini\nA="https://discord-webhook-url-here/"\n```'), []);
});

test('accepts one-paragraph note boxes and rejects ones the website cannot show', () => {
  assert.deepEqual(errors('> [!NOTE]\n> Some **text**.\n> More.'), []);
  rejects('> [!NOPE]\n> Text', /NOTE/);
  rejects('> [!NOTE]\n> One\n>\n> Two', /one paragraph/);
  rejects('> [!NOTE]\n> - item', /one paragraph/);
  rejects('::: note\nText', /\[!NOTE\]/);
});

test('annotations cannot be broken by file content', () => {
  const s = annotation(PATH, { level: 'error', line: 2, message: 'a\n::warning::b%' });
  assert.equal(s, `::error file=${PATH},line=2::a%0A::warning::b%25`);
});

for (const name of ['mod-guide.md', 'modder-page.md']) {
  test(`the ${name} template passes its own check`, async () => {
    const text = await readFile(new URL(`../templates/${name}`, import.meta.url), 'utf8');
    assert.deepEqual(checkGuide(text), []);
  });
}
