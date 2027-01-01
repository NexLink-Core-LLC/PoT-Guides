#!/usr/bin/env node
/**
 * Decides who can edit which page. Run by two workflows, always from the main
 * branch, never from a pull request's own copy:
 *
 *   page-claims.yml       records an owner when a maintainer adds the "verified" label to a claim
 *   check-page-owner.yml  blocks pull requests that change a page the author does not own
 *
 * Owners are kept in owners.json on the page-owners branch. They are matched by
 * GitHub account id, because names can be changed and then reused by someone else.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** People who can edit everything and verify claims. Find an id at https://api.github.com/users/<name> */
export const MAINTAINERS = [{ login: 'That411Guy', id: 100328348 }];
/** github-actions[bot]. Only its comments are trusted. */
export const BOT_ID = 41898282;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BRANCH = 'page-owners';
const FILE = 'owners.json';
const LABEL = 'verified';
const CLAIM_MARK = '<!-- page-claim -->';
const CHECK_MARK = '<!-- page-owner-check -->';
const CLAIM_URL = 'https://github.com/NexLink-Core-LLC/PoT-Guides/issues/new?template=claim_page.yml';
const PAGE_RE = /^guides\/path-of-titans\/(modders\/[a-z0-9-]+|(?!modders\/)[a-z0-9-]+\/path-of-titans-[a-z0-9-]+)\.md$/;

const isMaintainer = (user) => MAINTAINERS.some((m) => m.id === user.id);
const code = (s) => `\`${String(s).replace(/[`\r]/g, '').replace(/\n/g, ' ')}\``;
const shortName = (page) => path.posix.basename(page, '.md').replace(/^path-of-titans-/, '');

/** The path if it is a guide or modder page, otherwise null. */
export const pageOf = (file) => (PAGE_RE.test(file) ? file : null);

/** Find a page from what someone typed: a name, file name or link. */
export function findPage(text, pages) {
  const last = text.trim().toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').at(-1);
  const name = last.replace(/\.md$/, '').replace(/[\s_]+/g, '-').replace(/^path-of-titans-/, '');
  return pages.find((p) => shortName(p) === name) ?? null;
}

/** Check a pull request's files against the owner list. Anything not clearly allowed is a problem. */
export function checkFiles(files, author, owners) {
  const problems = [];
  const added = [];
  if (isMaintainer(author)) return { problems, added };
  for (const { filename, status } of files) {
    const name = code(filename);
    const pageOwners = owners[filename] ?? [];
    if (!pageOf(filename)) problems.push(`${name} is not a guide or modder page. Only NexLink Core can change it.`);
    else if (!['added', 'modified'].includes(status)) problems.push(`${name} can't be removed, renamed or replaced here. Please ask NexLink Core.`);
    else if (pageOwners.some((o) => o.id === author.id)) continue;
    else if (pageOwners.length) problems.push(`${name} belongs to another modder. If you work on it too, [claim it](${CLAIM_URL}).`);
    else if (status === 'added') added.push(filename);
    else problems.push(`${name} has not been claimed yet. If it is yours, [claim it](${CLAIM_URL}) first.`);
  }
  return { problems, added };
}

/** Everything that is read from or saved to GitHub. `request` rejects with a `status` on errors. */
export function createStore(request) {
  const all = async (url) => {
    const items = [];
    for (let page = 1; ; page++) {
      const batch = await request('GET', `${url}?per_page=100&page=${page}`);
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  };
  const orNull = (status) => (err) => {
    if (err.status === status) return null;
    throw err;
  };
  const readOwners = async () => {
    const file = await request('GET', `/contents/${FILE}?ref=${BRANCH}`).catch(orNull(404));
    return { owners: file ? JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')) : {}, sha: file?.sha };
  };

  return {
    owners: async () => (await readOwners()).owners,

    /** Apply `change` to the owner list, trying again if someone else saved in between. */
    async updateOwners(change, message) {
      for (let attempt = 1; ; attempt++) {
        const { owners, sha } = await readOwners();
        change(owners);
        const text = `${JSON.stringify(owners, null, 2)}\n`;
        try {
          if (!sha && !(await request('GET', `/git/ref/heads/${BRANCH}`).catch(orNull(404)))) {
            const tree = await request('POST', '/git/trees', { tree: [{ path: FILE, mode: '100644', type: 'blob', content: text }] });
            const commit = await request('POST', '/git/commits', { message, tree: tree.sha, parents: [] });
            await request('POST', '/git/refs', { ref: `refs/heads/${BRANCH}`, sha: commit.sha });
          } else {
            await request('PUT', `/contents/${FILE}`, { branch: BRANCH, message, sha, content: Buffer.from(text).toString('base64') });
          }
          return;
        } catch (err) {
          if (attempt === 5 || ![409, 422].includes(err.status)) throw err;
        }
      }
    },

    files: (number) => all(`/pulls/${number}/files`),
    botComment: async (number, mark) =>
      (await all(`/issues/${number}/comments`)).find((c) => c.user?.id === BOT_ID && c.body.startsWith(mark)) ?? null,
    comment: (number, body, existing) =>
      existing
        ? request('PATCH', `/issues/comments/${existing.id}`, { body })
        : request('POST', `/issues/${number}/comments`, { body }),
    close: (number) => request('PATCH', `/issues/${number}`, { state: 'closed', state_reason: 'completed' }),
    createLabel: () =>
      request('POST', '/labels', { name: LABEL, color: '0e8a16', description: 'NexLink Core confirmed who made this claim' }).catch(orNull(422)),
  };
}

/** A page claim was opened or edited, or its label changed. */
export async function onIssue({ action, issue, label, sender }, store, pages) {
  const typed = (issue.body ?? '').match(/^### Your page\s+(.+)$/m)?.[1];
  if (!typed || issue.pull_request) return;
  const labelled = action === 'labeled' || action === 'unlabeled';
  if (labelled && label?.name !== LABEL) return;

  const { number, user } = issue;
  const who = code(user.login);
  const comment = await store.botComment(number, CLAIM_MARK);
  // The page is read from our own comment, because the author can edit the claim at any time.
  const claimed = pages.find((p) => p === comment?.body.match(/^<!-- page: (.+) -->$/m)?.[1]);

  if (!labelled) {
    if (claimed) return;
    await store.createLabel();
    const page = findPage(typed, pages);
    if (!page) {
      await store.comment(number, `${CLAIM_MARK}\nI couldn't find that page. Please edit your claim and enter one of these names:\n\n${pages.map((p) => code(shortName(p))).sort().join(', ')}\n\nIf your page isn't listed, open a pull request that adds it first.`, comment);
      return;
    }
    const current = (await store.owners())[page] ?? [];
    const taken = current.length ? `\n\n**This page already has an owner:** ${current.map((o) => code(o.login)).join(', ')}. NexLink Core will check with them first.` : '';
    await store.comment(number, `${CLAIM_MARK}\n<!-- page: ${page} -->\nThanks! ${who} is claiming **${shortName(page)}** (${code(page)}).${taken}\n\n**Next step:** send the link to this claim to NexLink Core on Discord, from the Discord account you use for your mod. That is how we know it's you.\n\nIf this is the wrong page, close this claim and open a new one.`, comment);
    return;
  }

  if (!isMaintainer(sender)) {
    await store.comment(number, `Nothing was changed, because ${code(sender.login)} is not on the list of people who can verify claims.`);
    return;
  }
  if (action === 'unlabeled') {
    // Found by claim number, so this also works after the page was renamed or deleted.
    await store.updateOwners((owners) => {
      for (const [page, list] of Object.entries(owners)) {
        owners[page] = list.filter((o) => o.claim !== number);
        if (!owners[page].length) delete owners[page];
      }
    }, `Remove the owner added by claim #${number}`);
    await store.comment(number, `This claim no longer lets ${who} edit a page.`);
    return;
  }
  if (!claimed) {
    await store.comment(number, 'Nothing was changed, because this claim has no valid page yet. Remove the label, correct the page, then add the label again.');
    return;
  }
  await store.updateOwners((owners) => {
    const others = (owners[claimed] ?? []).filter((o) => o.id !== user.id);
    owners[claimed] = [...others, { login: user.login, id: user.id, claim: number }];
  }, `Add ${user.login} as an owner of ${shortName(claimed)} (#${number})`);
  await store.comment(number, `Verified. ${who} can now edit **${shortName(claimed)}**: [open the page](https://github.com/NexLink-Core-LLC/PoT-Guides/blob/main/${claimed}) and click the pencil.\n\nAlready have a pull request open? Close and reopen it to run the check again.`);
  await store.close(number);
}

/** @returns {Promise<boolean>} whether the pull request may be merged */
export async function onPullRequest({ pull_request: pr }, store) {
  const files = await store.files(pr.number);
  if (files.length !== pr.changed_files) throw new Error('GitHub returned an incomplete file list. Close and reopen the pull request to try again.');
  const { problems, added } = checkFiles(files, pr.user, await store.owners());
  for (const p of problems) console.log(`Blocked: ${p}`);

  const list = (items) => items.slice(0, 20).map((i) => `- ${i}`).join('\n') + (items.length > 20 ? `\n- and ${items.length - 20} more` : '');
  const comment = await store.botComment(pr.number, CHECK_MARK);
  let body = null;
  if (problems.length) body = `This can't be merged yet:\n\n${list(problems)}\n\nOnce that's sorted, close and reopen this pull request to check it again.`;
  else if (added.length) body = `This adds a new page:\n\n${list(added.map(code))}\n\nNexLink Core will confirm who you are before merging. After that, [claim the page](${CLAIM_URL}) so that only you can edit it.`;
  else if (comment) body = 'You can edit everything changed here. NexLink Core will review it next.';
  if (body) await store.comment(pr.number, `${CHECK_MARK}\n${body}`, comment);
  return !problems.length;
}

async function main() {
  const { GITHUB_EVENT_PATH, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
  const event = JSON.parse(await readFile(GITHUB_EVENT_PATH, 'utf8'));
  const store = createStore(async (method, url, body) => {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${url}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'User-Agent': 'page-owners',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw Object.assign(new Error(`${method} ${url} returned ${res.status}`), { status: res.status });
    return res.json();
  });

  if (event.pull_request) {
    if (!(await onPullRequest(event, store))) {
      console.log('::error::This pull request changes files you cannot edit. See the comment on the pull request.');
      process.exitCode = 1;
    }
    return;
  }
  const entries = await readdir(path.join(ROOT, 'guides'), { recursive: true, withFileTypes: true });
  const pages = entries
    .filter((e) => e.isFile())
    .map((e) => path.relative(ROOT, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
    .filter(pageOf);
  await onIssue(event, store, pages);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
