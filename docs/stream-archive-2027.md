# 2027 stream archive rollover (2026-12-21)

## Allocation

Measured local published asset trees under the existing 2026 shards (only files under public/data/streams/<creator>/2026_*). 23 creators, 28,198,723,722 bytes = 26.26 GiB, as of 2026-12-21; this is the working tree, not Git object/history size. Do not reassign 2024–26 data. Estimate each creator at max(2026 measured bytes × 1.25, 512 MiB); stress case × 1.50 with same minimum. Greedy largest-first placement into ten shards. All normal forecasts are below the allocation target of 4 GiB, stress forecasts below the 6 GiB soft limit, not a guarantee of future storage.

| Shard | Creators | 2026 GiB | 2027 plan GiB | +50% stress GiB |
|---|---|---:|---:|---:|
| 2027-a | sui | 2.99 | 3.74 | 4.48 |
| 2027-b | shiori | 2.86 | 3.57 | 4.29 |
| 2027-c | kloa, joi | 2.55 | 3.19 | 3.83 |
| 2027-d | hazel, chu2u | 2.71 | 3.39 | 4.07 |
| 2027-e | liko, sumire | 2.52 | 3.15 | 3.78 |
| 2027-f | izayoi, rhea, azi | 2.58 | 3.65 | 4.28 |
| 2027-g | mizuki, nightin, yua | 2.42 | 3.45 | 4.04 |
| 2027-h | harei, mingqian-nailv, michiya | 2.53 | 3.16 | 3.79 |
| 2027-i | nagisa, mofu, komichi | 2.44 | 3.15 | 3.68 |
| 2027-j | mitsuri, nana7mi, viridis | 2.67 | 3.33 | 4.00 |

## Rehearsal

Run `npm run streams:test` for the shard, collector-failure, helper, year-boundary and transaction-guard tests. Run `node --test scripts/tests/sync-streams.test.mjs scripts/tests/stream-recaps.test.mjs` for the additional collector/recap fixtures. The year-boundary fixture uses synthetic recordings and isolated source, repo and state directories; it does not call the publishing wrapper or configure production remotes. Verifies all 23 mappings, exact Next asset route destinations, prior year paths, 2026 SUI and 2027 SUI/Shiori collection in two incremental runs. In the negative control the 00:05 Jan 1 recording had the date Dec 31 due to UTC formatting; deriving date from the validated stream ID fixes the local calendar label.

## Rollout order

1. Initialize and clone new shard repos on main; verify origin, write access and local/remote head equality. No existing data migration.
2. Deploy this map to the serving Next site; ensure 2026 routes still exist and 2027 asset rewrites are included. The index URL is shared across years; do not let the index reference new assets before their routes exist.
3. Back up and port the map, date fix and transaction guard into the actual Windows publisher's checkout. Verify no live lock/pending transaction, new checkouts and all mappings, preserving its unrelated changes. No service restart or forced publish required: the scheduled runner reads the files on its next 04:00 run (China time).
4. Check the next normal run's completion and later first real 2027 row plus asset URLs. No fabricated public stream. Preserve 2027 routes if rolling back a producer after real new-year entries have been indexed. Don't use streams:publish as a dry-run.

## Pending transaction safety

Before changing the publisher's configuration, check the existing journal and lock. `npm run streams:check -- --json` may exit zero with a `pending-transaction` warning; do not treat that as an all-clear for changing the map. Require zero failures, no pending transaction, and (when checked online) all 16 `repository-up-to-date` records. `--offline` does not compare remote heads; remote read access does not prove push permission.

The publisher now records a SHA-256 digest of the complete shard configuration and each repository's branch in new transactions. It refuses incompatible pending journals before collecting or pushing. A journal from the old schema has no digest; preserve it, do not delete it or substitute the new map. If recovery is required, restore the verified original `config/stream-shards.json`, compare the journal repository identities, phase, local and remote heads with its recorded old/new SHAs, and obtain operator approval before explicitly using `--resume-legacy-config <verified-original-config-file>` with the publisher. That option is for a verified legacy transaction only, not a dry run or an automatic migration. Finish the old transaction before switching to all 16 repositories. A configuration file supplied by itself is not evidence of its historical origin. Do not edit the map while the publisher runs.
