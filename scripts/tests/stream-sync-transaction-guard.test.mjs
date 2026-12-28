import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { listConfiguredRepos } from '../stream-shards.mjs';
import { shardConfigDigest, validatePendingTransaction } from '../stream-sync-transaction-guard.mjs';

const oldConfig = {
  version: 1,
  index: { repo: 'fixture/index', branch: 'main' },
  shards: { '2026-a': { repo: 'fixture/2026-a', branch: 'main', year: 2026 } },
  assignments: { '2026:creator': '2026-a' },
};
const expanded = {
  ...oldConfig,
  shards: { ...oldConfig.shards, '2027-a': { repo: 'fixture/2027-a', branch: 'main', year: 2027 } },
  assignments: { ...oldConfig.assignments, '2027:creator': '2027-a' },
};
const changedMap = { ...oldConfig, assignments: { '2026:other': '2026-a' } };
const records = (config) => listConfiguredRepos(config);
function transaction(config, legacy = false) {
  const value = {
    id: 'synthetic', phase: 'validated', syncArgs: [],
    repositories: Object.fromEntries(records(config).map((record) => [record.id, {
      kind: record.kind, repo: record.repo, ...(legacy ? {} : { branch: record.branch }),
      oldSha: '0'.repeat(40), newSha: null, pushed: false,
    }])),
  };
  if (!legacy) value.configDigest = shardConfigDigest(config);
  return value;
}

test('matching full configuration resumes; object key order and formatting do not change digest', () => {
  const reordered = { assignments: oldConfig.assignments, shards: oldConfig.shards, index: oldConfig.index, version: 1 };
  assert.equal(shardConfigDigest(oldConfig), shardConfigDigest(reordered));
  assert.doesNotThrow(() => validatePendingTransaction(transaction(oldConfig), records(reordered), reordered));
});

test('addition, removal, repo identity, branch and assignment changes reject before recovery', () => {
  for (const legacy of [false, true]) {
    assert.throws(() => validatePendingTransaction(transaction(oldConfig, legacy), records(expanded), expanded, oldConfig), /repository set differs/);
    assert.throws(() => validatePendingTransaction(transaction(expanded, legacy), records(oldConfig), oldConfig, expanded), /repository set differs/);
  }
  const changedRepo = structuredClone(oldConfig);
  changedRepo.shards['2026-a'].repo = 'fixture/different';
  assert.throws(() => validatePendingTransaction(transaction(oldConfig), records(changedRepo), changedRepo), /repository identity differs/);
  const changedBranch = structuredClone(oldConfig);
  changedBranch.shards['2026-a'].branch = 'other';
  assert.throws(() => validatePendingTransaction(transaction(oldConfig), records(changedBranch), changedBranch), /repository identity differs/);
  assert.throws(() => validatePendingTransaction(transaction(oldConfig), records(changedMap), changedMap), /digest differs/);
});

test('legacy requires verified original configuration; no implicit migration or digest backfill', () => {
  const legacy = transaction(oldConfig, true);
  const before = JSON.stringify(legacy);
  assert.throws(() => validatePendingTransaction(legacy, records(oldConfig), oldConfig), /legacy transaction has no digest/);
  assert.throws(() => validatePendingTransaction(legacy, records(changedMap), changedMap, oldConfig), /legacy configuration differs/);
  assert.doesNotThrow(() => validatePendingTransaction(legacy, records(oldConfig), oldConfig, oldConfig));
  assert.equal(JSON.stringify(legacy), before);
  assert.equal(Object.hasOwn(legacy, 'configDigest'), false);
});

test('invalid or incomplete recorded repository state rejects', () => {
  const value = transaction(oldConfig);
  value.repositories['2026-a'].pushed = true;
  assert.throws(() => validatePendingTransaction(value, records(oldConfig), oldConfig), /invalid repository state/);
  const missingBranch = transaction(oldConfig);
  delete missingBranch.repositories['2026-a'].branch;
  assert.throws(() => validatePendingTransaction(missingBranch, records(oldConfig), oldConfig), /missing or mismatched branch/);
});

function rejectedWrapper({ activeConfig, pending, legacyProof, expected }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stream-sync-guard-'));
  try {
    const scripts = path.join(root, 'scripts');
    const state = path.join(root, 'state');
    const repos = path.join(root, 'fixture-repos');
    fs.mkdirSync(scripts);
    fs.mkdirSync(state);
    fs.mkdirSync(path.join(root, 'config'));
    fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}');
    for (const file of ['sync-and-push.mjs', 'stream-shards.mjs', 'stream-sync-transaction-guard.mjs']) {
      fs.copyFileSync(new URL('../' + file, import.meta.url), path.join(scripts, file));
    }
    const sentinel = path.join(root, 'collector-called');
    // If the collector were reached it would write only a synthetic sentinel;
    // there are NO checkouts or remotes in this fixture.
    fs.writeFileSync(path.join(scripts, 'sync_streams.mjs'), 'import fs from "node:fs"; fs.writeFileSync(' + JSON.stringify(sentinel) + ', "unexpected");');
    fs.writeFileSync(path.join(root, 'config', 'stream-shards.json'), JSON.stringify(activeConfig));
    const pendingPath = path.join(state, 'stream-sync-transaction.json');
    const original = JSON.stringify(pending, null, 2) + '\n';
    fs.writeFileSync(pendingPath, original);
    const args = [path.join(scripts, 'sync-and-push.mjs')];
    if (legacyProof) {
      const proof = path.join(root, 'verified-legacy.json');
      fs.writeFileSync(proof, JSON.stringify(legacyProof));
      args.push('--resume-legacy-config', proof);
    }
    const result = spawnSync(process.execPath, args, {
      cwd: root,
      env: { ...process.env, STREAM_REPOS_ROOT: repos, STREAM_SYNC_STATE_DIR: state },
      encoding: 'utf8',
      timeout: 10000,
    });
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, expected);
    assert.equal(fs.readFileSync(pendingPath, 'utf8'), original, 'rejected transaction must remain byte-identical');
    assert.deepEqual(fs.readdirSync(state), ['stream-sync-transaction.json']);
    assert.equal(fs.existsSync(sentinel), false);
    assert.equal(fs.existsSync(repos), false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('real wrapper rejects old pending transaction after expansion without changing transaction or creating lock/collector output', () => {
  rejectedWrapper({ activeConfig: expanded, pending: transaction(oldConfig, true), legacyProof: oldConfig, expected: /repository set differs/ });
});

test('real wrapper rejects mapping change and unverified legacy transaction without changing state', () => {
  rejectedWrapper({ activeConfig: changedMap, pending: transaction(oldConfig), expected: /digest differs/ });
  rejectedWrapper({ activeConfig: oldConfig, pending: transaction(oldConfig, true), expected: /has no digest/ });
});
