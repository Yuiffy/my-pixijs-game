import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { parseCheckpoint, type Checkpoint } from './checkpoint';

const directory = process.env.SUMMIT_SAVES || join(__dirname, 'saves');
const fileName = (key: string, toy: boolean) => join(
    directory,
    `${createHash('sha256')
      .update((toy ? 'toy/' : 'web/') + key)
      .digest('hex')}.json`,
  );
export const saveKey = () => randomBytes(24).toString('hex');
export const isKey = (k: unknown): k is string => typeof k === 'string' && /^[0-9a-f]{48}$/.test(k);
let count = -1;
export function recover(key: string, toy: boolean) {
  if (!isKey(key)) return;
  try {
    return parseCheckpoint(readFileSync(fileName(key, toy), 'utf8'));
  } catch {
    return undefined;
  }
}
// Bounded small files in the service's private StateDirectory. Only trusted
// server snapshots are written here. There is no save upload or file route.
export function persist(key: string, toy: boolean, save: Checkpoint) {
  try {
    if (count === -1) {
      mkdirSync(directory, { recursive: true, mode: 0o700 });
      count = readdirSync(directory).filter((f) => /^[a-f0-9]{64}\.json$/.test(f)).length;
    }
    const file = fileName(key, toy);
    const existing = existsSync(file);
    if (!existing && count >= 25000) return false;
    const data = JSON.stringify(save);
    if (data.length > 64000) return false;
    writeFileSync(`${file}.writing`, data, { mode: 0o600 });
    renameSync(`${file}.writing`, file);
    if (!existing) count++;
    return true;
  } catch {
    return false;
  }
}
