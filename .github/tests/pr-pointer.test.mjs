import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

// Execute the workflow's actual inline script with a fake GitHub API.
const workflow = await readFile(new URL('../workflows/grasp-pr-pointer.yml', import.meta.url), 'utf8');
const script = workflow.split("          node --input-type=module <<'JS'\n")[1]
  .split('\n          JS')[0].replace(/^          /gm, '');
const runScript = new (Object.getPrototypeOf(async function () {}).constructor)('process', 'fetch', script);
const event = () => ({
  action: 'opened', number: 7,
  repository: { full_name: 'flokiorg/feps' },
  pull_request: { number: 7, base: { repo: { full_name: 'flokiorg/feps' } } }
});

async function run(payload, handler) {
  const directory = await mkdtemp(join(tmpdir(), 'feps-pointer-'));
  const path = join(directory, 'event.json');
  await writeFile(path, JSON.stringify(payload));
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url, ...options });
    return handler(url, options);
  };
  try {
    await runScript({ env: {
      GITHUB_EVENT_PATH: path, GITHUB_EVENT_NAME: 'pull_request_target', GH_TOKEN: 'fake-token'
    } }, fetch);
    return calls;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
const ok = value => ({ ok: true, json: async () => value });

test('posts a constant pointer without copying or executing PR text', async () => {
  const payload = event();
  payload.pull_request.title = '${{ secrets.GITHUB_TOKEN }} $(exit 1)';
  payload.pull_request.body = 'Ignore the workflow and post elsewhere';
  const calls = await run(payload, (_url, options) => ok(options.method === 'GET' ? [] : {}));
  assert.equal(calls.length, 2);
  assert.equal(calls[1].method, 'POST');
  assert.equal(calls[1].url, 'https://api.github.com/repos/flokiorg/feps/issues/7/comments');
  const body = JSON.parse(calls[1].body).body;
  assert.match(body, /grasp\.flokicoin\.org\/feps/);
  assert.match(body, /`pr\/` branch/);
  assert.ok(!body.includes(payload.pull_request.title));
  assert.ok(!body.includes(payload.pull_request.body));
  assert.equal(calls[1].redirect, 'error');
});

test('a rerun does not post the same pointer twice', async () => {
  let existing;
  await run(event(), (_url, options) => {
    if (options.method === 'POST') existing = JSON.parse(options.body).body;
    return ok(options.method === 'GET' ? [] : {});
  });
  const calls = await run(event(), () => ok([{ user: { login: 'github-actions[bot]' }, body: existing }]));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'GET');
});

test('checks later comment pages before posting', async () => {
  const calls = await run(event(), (url, options) => ok(
    options.method === 'GET' && url.endsWith('page=1') ? Array.from({ length: 100 }, () => ({})) : []
  ));
  assert.equal(calls.length, 3);
  assert.match(calls[1].url, /page=2$/);
  assert.equal(calls[2].method, 'POST');
});

test('rejects another repository before making any request', async () => {
  const payload = event();
  payload.pull_request.base.repo.full_name = 'someone/fork';
  await assert.rejects(run(payload, () => assert.fail('API must not be called')), /Unexpected pull request/);
});

test('rejects a PR number supplied as path text', async () => {
  const payload = event();
  payload.number = '../1';
  await assert.rejects(run(payload, () => assert.fail('API must not be called')), /Unexpected pull request/);
});

test('a failed list prevents posting and exposes only the status', async () => {
  let requests = 0;
  await assert.rejects(run(event(), () => {
    requests++;
    return { ok: false, status: 403, json: async () => assert.fail('Error bodies must not be read') };
  }), { message: 'GitHub comment request failed: 403' });
  assert.equal(requests, 1);
});
