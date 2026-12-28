import crypto from 'node:crypto';

// Keep array order but canonicalize object keys so harmless JSON formatting
// changes do not strand an otherwise identical transaction.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  }
  return value;
}

export function shardConfigDigest(config) {
  return crypto.createHash('sha256')
    .update(JSON.stringify(canonical(config)), 'utf8').digest('hex');
}

export function validatePendingTransaction(transaction, records, config, legacyConfig = null) {
  const reject = (reason) => {
    throw new Error(`Pending stream sync transaction is incompatible: ${reason}. `
      + 'Preserve the transaction and its original configuration; do not delete or reset it.');
  };
  const states = transaction?.repositories;
  if (!states || Array.isArray(states) || typeof states !== 'object') reject('invalid repositories');
  const expectedIds = records.map((record) => record.id).sort();
  const actualIds = Object.keys(states).sort();
  if (JSON.stringify(expectedIds) !== JSON.stringify(actualIds)) {
    reject('repository set differs from the active shard configuration');
  }
  if (!['created', 'syncing', 'validated', 'assets-pushed', 'index-committed', 'complete'].includes(transaction.phase)
    || !Array.isArray(transaction.syncArgs) || !transaction.syncArgs.every((arg) => typeof arg === 'string')) reject('invalid phase or sync arguments');

  const isSha = (value) => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(value);
  for (const record of records) {
    const state = states[record.id];
    if (!state || state.repo !== record.repo || state.kind !== record.kind
      || (state.branch !== undefined && state.branch !== record.branch)) {
      reject(`repository identity differs for ${record.id}`);
    }
    if (!isSha(state.oldSha) || !(state.newSha === null || isSha(state.newSha))
      || typeof state.pushed !== 'boolean' || (state.pushed && !state.newSha)) {
      reject(`invalid repository state for ${record.id}`);
    }
  }

  const active = shardConfigDigest(config);
  if (Object.hasOwn(transaction, 'configDigest')) {
    if (transaction.configDigest !== active) reject('shard configuration digest differs');
    for (const record of records) {
      if (states[record.id].branch !== record.branch) reject(`missing or mismatched branch for ${record.id}`);
    }
  } else {
    // No digest existed in the old schema. Matching identities alone cannot
    // prove that historical creator/year assignments were the same.
    if (!legacyConfig) {
      reject('legacy transaction has no digest; restore its original configuration and explicitly supply --resume-legacy-config <verified original config file>');
    }
    if (shardConfigDigest(legacyConfig) !== active) reject('supplied legacy configuration differs from active configuration');
  }
}
