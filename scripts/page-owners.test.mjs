import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOT_ID, MAINTAINERS, checkFiles, createStore, findPage, onIssue, onPullRequest, pageOf } from './page-owners.mjs';

const M = 'guides/path-of-titans/modders/';
const LPR = 'guides/path-of-titans/utility-mods/path-of-titans-lpr-enhancements.md';
const PAGES = [`${M}absentia.md`, `${M}ancient-gods.md`, LPR];
const MAINTAINER = { login: MAINTAINERS[0].login, id: MAINTAINERS[0].id };
const ALICE = { login: 'alice', id: 1 };
const MALLORY = { login: 'mallory', id: 2 };
const OWNERS = { [PAGES[0]]: [{ ...ALICE, claim: 7 }] };
const edit = (filename, status = 'modified') => ({ filename, status });

/** A small in-memory GitHub, so the tests cover the real requests. */
function github({ owners = null, files = [], conflicts = 0 } = {}) {
  const gh = { owners, comments: [], labels: new Set(), closed: false, calls: [] };
  let tree;
  gh.request = async (method, path, body) => {
    gh.calls.push(`${method} ${path}`);
    const fail = (status) => { throw Object.assign(new Error(`${method} ${path} returned ${status}`), { status }); };
    if (path.startsWith('/contents/')) {
      if (method === 'GET') {
        if (!gh.owners) fail(404);
        return { sha: 'abc', content: Buffer.from(JSON.stringify(gh.owners)).toString('base64') };
      }
      assert.equal(body.branch, 'page-owners');
      if (conflicts-- > 0) fail(409);
      gh.owners = JSON.parse(Buffer.from(body.content, 'base64'));
      return {};
    }
    if (path.startsWith('/git/ref/')) return gh.owners ? {} : fail(404);
    if (path === '/git/trees') { tree = body.tree[0].content; return { sha: 't' }; }
    if (path === '/git/commits') return { sha: 'c' };
    if (path === '/git/refs') { gh.owners = JSON.parse(tree); return {}; }
    if (path === '/labels') { if (gh.labels.has(body.name)) fail(422); gh.labels.add(body.name); return {}; }
    if (/^\/pulls\/\d+\/files/.test(path)) {
      const page = Number(path.match(/[?&]page=(\d+)/)[1]);
      return files.slice((page - 1) * 100, page * 100);
    }
    if (/^\/issues\/\d+\/comments/.test(path)) {
      if (method === 'GET') return path.includes('&page=1') ? gh.comments : [];
      gh.comments.push({ id: gh.comments.length + 100, user: { id: BOT_ID }, body: body.body });
      return {};
    }
    if (/^\/issues\/comments\/\d+$/.test(path)) { gh.comments.find((c) => path.endsWith(`/${c.id}`)).body = body.body; return {}; }
    if (/^\/issues\/\d+$/.test(path)) { gh.closed = body.state === 'closed'; return {}; }
    return fail(500);
  };
  gh.store = createStore(gh.request);
  return gh;
}

const issue = (action, { page = 'absentia', user = ALICE, sender = user, label } = {}) => ({
  action, sender, label: label && { name: label }, issue: { number: 7, user, body: `### Your page\n\n${page}\n\n### Your Discord name\n\nalice` },
});
const claim = (gh, event) => onIssue(event, gh.store, PAGES);
const pull = (user, files, changed = files.length) => ({ pull_request: { number: 9, user, changed_files: changed } });

test('only real guide pages count as pages', () => {
  assert.equal(pageOf(PAGES[0]), PAGES[0]);
  assert.equal(pageOf(LPR), LPR);
  for (const f of [`${M}Absentia.md`, `${M}x/../absentia.md`, `${M}absentia.md\n`, 'README.md', 'scripts/check-guides.mjs']) assert.equal(pageOf(f), null, f);
});

test('finds a page from a name, file name or link', () => {
  for (const t of ['absentia', ' Absentia ', 'absentia.md', `https://github.com/NexLink-Core-LLC/PoT-Guides/blob/main/${M}absentia.md`, 'https://example.com/modded-dinosaurs/absentia/']) {
    assert.equal(findPage(t, PAGES), PAGES[0], t);
  }
  assert.equal(findPage('Ancient Gods', PAGES), PAGES[1]);
  assert.equal(findPage('LPR Enhancements', PAGES), LPR);
  for (const t of ['', 'absent', 'absentia @everyone', '_No response_']) assert.equal(findPage(t, PAGES), null, t);
});

test('the owner can edit their page, and only theirs', () => {
  assert.deepEqual(checkFiles([edit(PAGES[0])], ALICE, OWNERS).problems, []);
  assert.match(checkFiles([edit(PAGES[0])], MALLORY, OWNERS).problems[0], /another modder/);
  assert.match(checkFiles([edit(PAGES[0]), edit(PAGES[1])], ALICE, OWNERS).problems.join(), /ancient-gods.*not been claimed/);
});

test('ownership follows the account id, not the name', () => {
  assert.deepEqual(checkFiles([edit(PAGES[0])], { login: 'renamed', id: 1 }, OWNERS).problems, []);
  assert.equal(checkFiles([edit(PAGES[0])], { login: 'alice', id: 99 }, OWNERS).problems.length, 1);
});

test('blocks other files, removals, renames and links', () => {
  for (const f of ['README.md', '.github/workflows/check-guides.yml', 'scripts/page-owners.mjs', 'owners.json']) {
    for (const s of ['added', 'modified', 'removed']) assert.equal(checkFiles([edit(f, s)], ALICE, OWNERS).problems.length, 1, f);
  }
  for (const s of ['removed', 'renamed', 'copied', 'changed']) assert.equal(checkFiles([edit(PAGES[0], s)], ALICE, OWNERS).problems.length, 1, s);
  assert.equal(checkFiles([{ ...edit(`${M}new.md`, 'renamed'), previous_filename: PAGES[0] }], MALLORY, OWNERS).problems.length, 1);
});

test('new pages are allowed but reported, unless someone owns the name', () => {
  const r = checkFiles([edit(`${M}new.md`, 'added')], MALLORY, OWNERS);
  assert.deepEqual(r, { problems: [], added: [`${M}new.md`] });
  assert.equal(checkFiles([edit(PAGES[0], 'added')], MALLORY, OWNERS).problems.length, 1);
});

test('maintainers can edit anything', () => assert.deepEqual(checkFiles([edit('README.md')], MAINTAINER, OWNERS).problems, []));

test('a claim is recorded only after a maintainer adds the label', async () => {
  const gh = github();
  await claim(gh, issue('opened'));
  assert.equal(gh.owners, null);
  assert.match(gh.comments[0].body, /absentia/);
  await claim(gh, issue('labeled', { label: 'verified', sender: MALLORY }));
  assert.equal(gh.owners, null);
  await claim(gh, issue('labeled', { label: 'bug', sender: MAINTAINER }));
  assert.equal(gh.owners, null);
  await claim(gh, issue('labeled', { label: 'verified', sender: MAINTAINER }));
  assert.deepEqual(gh.owners, OWNERS);
  assert.ok(gh.closed);
  assert.match(gh.comments.at(-1).body, /alice/);
});

test('editing the claim later cannot change the page', async () => {
  const gh = github();
  await claim(gh, issue('opened'));
  await claim(gh, issue('edited', { page: 'ancient-gods' }));
  await claim(gh, issue('labeled', { page: 'ancient-gods', label: 'verified', sender: MAINTAINER }));
  assert.deepEqual(Object.keys(gh.owners), [PAGES[0]]);
});

test('a page marker written by someone else is ignored', async () => {
  const gh = github();
  gh.comments.push({ id: 1, user: MALLORY, body: `<!-- page-claim -->\n<!-- page: ${PAGES[1]} -->` });
  await claim(gh, issue('labeled', { label: 'verified', sender: MAINTAINER }));
  assert.equal(gh.owners, null);
  assert.equal(gh.closed, false);
});

test('an unknown page can be corrected by editing, and is not repeated back', async () => {
  const gh = github();
  await claim(gh, issue('opened', { page: '@everyone nope' }));
  assert.equal(gh.comments.length, 1);
  assert.doesNotMatch(gh.comments[0].body, /everyone/);
  await claim(gh, issue('edited'));
  assert.equal(gh.comments.length, 1);
  assert.match(gh.comments[0].body, new RegExp(`<!-- page: ${PAGES[0]} -->`));
});

test('a second owner is added, and the claim says the page already has one', async () => {
  const gh = github({ owners: structuredClone(OWNERS), conflicts: 1 });
  await claim(gh, issue('opened', { user: MALLORY }));
  assert.match(gh.comments[0].body, /already .*`alice`/);
  await claim(gh, issue('labeled', { user: MALLORY, label: 'verified', sender: MAINTAINER }));
  assert.deepEqual(gh.owners[PAGES[0]].map((o) => o.id), [1, 2]);
});

test('removing the label removes that owner only', async () => {
  const gh = github({ owners: { [PAGES[0]]: [{ ...ALICE, claim: 7 }, { ...MALLORY, claim: 8 }] } });
  await claim(gh, issue('unlabeled', { label: 'verified', sender: MAINTAINER }));
  assert.deepEqual(gh.owners[PAGES[0]].map((o) => o.id), [2]);
});

test('other issues are left alone', async () => {
  const gh = github();
  await onIssue({ action: 'opened', sender: ALICE, issue: { number: 1, user: ALICE, body: 'A bug' } }, gh.store, PAGES);
  assert.deepEqual(gh.calls, []);
});

test('a blocked pull request gets one comment, updated once fixed', async () => {
  const gh = github({ owners: structuredClone(OWNERS), files: [edit(PAGES[0])] });
  assert.equal(await onPullRequest(pull(MALLORY, [1]), gh.store), false);
  assert.equal(await onPullRequest(pull(MALLORY, [1]), gh.store), false);
  assert.equal(gh.comments.length, 1);
  assert.match(gh.comments[0].body, /another modder/);
  gh.owners[PAGES[0]].push({ ...MALLORY, claim: 8 });
  assert.equal(await onPullRequest(pull(MALLORY, [1]), gh.store), true);
  assert.equal(gh.comments.length, 1);
  assert.doesNotMatch(gh.comments[0].body, /another modder/);
});

test('an allowed pull request gets no comment', async () => {
  const gh = github({ owners: OWNERS, files: [edit(PAGES[0])] });
  assert.equal(await onPullRequest(pull(ALICE, [1]), gh.store), true);
  assert.equal(gh.comments.length, 0);
});

test('reads every page of files, and stops if the list is incomplete', async () => {
  const files = [...Array(100).fill(edit(PAGES[0])), edit('README.md')];
  const gh = github({ owners: OWNERS, files });
  assert.equal(await onPullRequest(pull(ALICE, files), gh.store), false);
  await assert.rejects(onPullRequest(pull(ALICE, files, 102), gh.store), /incomplete/);
});

test('file names in comments cannot mention people or break out', async () => {
  const gh = github({ files: [edit('a`@everyone\n# hi')] });
  await onPullRequest(pull(MALLORY, [1]), gh.store);
  assert.match(gh.comments[0].body, /`a@everyone # hi`/);
});
