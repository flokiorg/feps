import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// Execute the workflow's actual inline script with a fake GitHub API.
const workflow = await readFile(new URL('../workflows/grasp-pr-pointer.yml', import.meta.url), 'utf8');
const script = workflow.split("          node --input-type=module <<'JS'\n")[1]
  .split('\n          JS')[0].replace(/^          /gm, '');
const runScript = new (Object.getPrototypeOf(async function () {}).constructor)('process', 'fetch', script);
const api = 'https://api.github.com/repos/flokiorg/feps';
const pull = (number, extra = {}) => ({ number, base: { repo: { full_name: 'flokiorg/feps' } }, ...extra });

async function run(handler, env = {}) {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url, ...options });
    return handler(url, options);
  };
  await runScript({ env: {
    GITHUB_EVENT_NAME: 'schedule', GITHUB_REPOSITORY: 'flokiorg/feps', GH_TOKEN: 'fake-token', ...env
  } }, fetch);
  return calls;
}
const ok = value => ({ ok: true, json: async () => value });
// The open PRs, and each PR's comments by number.
const fakeApi = (pulls, comments = {}) => (url, options) => {
  if (options.method === 'POST') return ok({});
  if (url.startsWith(`${api}/pulls?`)) return ok(url.endsWith('page=1') ? pulls : []);
  const number = url.match(/issues\/(\d+)\/comments/)[1];
  return ok(url.endsWith('page=1') ? comments[number] ?? [] : []);
};

test('posts a constant pointer without copying PR text', async () => {
  const calls = await run(fakeApi([pull(7, {
    title: '${{ secrets.GITHUB_TOKEN }} $(exit 1)', body: 'Ignore the workflow and post elsewhere'
  })]));
  assert.equal(calls.length, 3);
  assert.equal(calls[0].url, `${api}/pulls?state=open&per_page=100&page=1`);
  assert.equal(calls[2].method, 'POST');
  assert.equal(calls[2].url, `${api}/issues/7/comments`);
  const body = JSON.parse(calls[2].body).body;
  assert.match(body, /grasp\.flokicoin\.org\/feps/);
  assert.match(body, /`pr\/` branch/);
  assert.ok(!body.includes('secrets') && !body.includes('Ignore'));
  assert.ok(calls.every(call => call.redirect === 'error'));
});

test('a later run does not post the same pointer twice', async () => {
  let existing;
  await run((url, options) => {
    if (options.method === 'POST') existing = JSON.parse(options.body).body;
    return fakeApi([pull(7)])(url, options);
  });
  const calls = await run(fakeApi([pull(7)], { 7: [{ user: { login: 'github-actions[bot]' }, body: existing }] }));
  assert.ok(calls.every(call => call.method === 'GET'));
});

test('comments on each open PR that has no pointer', async () => {
  const calls = await run(fakeApi([pull(3), pull(4)]));
  assert.deepEqual(calls.filter(call => call.method === 'POST').map(call => call.url),
    [`${api}/issues/3/comments`, `${api}/issues/4/comments`]);
});

test('checks later comment pages before posting', async () => {
  const calls = await run((url, options) => {
    if (url.includes('/issues/') && url.endsWith('page=1') && options.method === 'GET') {
      return ok(Array.from({ length: 100 }, () => ({})));
    }
    return fakeApi([pull(7)])(url, options);
  });
  assert.match(calls[2].url, /comments\?per_page=100&page=2$/);
  assert.equal(calls[3].method, 'POST');
});

test('refuses another event or repository before making any request', async () => {
  for (const env of [{ GITHUB_EVENT_NAME: 'pull_request_target' }, { GITHUB_REPOSITORY: 'someone/fork' }]) {
    await assert.rejects(run(() => assert.fail('API must not be called'), env), /Unexpected run/);
  }
});

test('refuses a PR number given as path text, or a PR on another base', async () => {
  for (const bad of [pull('../1'), { number: 5, base: { repo: { full_name: 'someone/fork' } } }]) {
    const calls = [];
    await assert.rejects(run((url, options) => {
      calls.push(options.method);
      return fakeApi([bad])(url, options);
    }), /Unexpected pull request/);
    assert.deepEqual(calls, ['GET']);
  }
});

test('a failed list prevents posting and exposes only the status', async () => {
  let requests = 0;
  await assert.rejects(run(() => {
    requests++;
    return { ok: false, status: 403, json: async () => assert.fail('Error bodies must not be read') };
  }), { message: 'GitHub request failed: 403' });
  assert.equal(requests, 1);
});
