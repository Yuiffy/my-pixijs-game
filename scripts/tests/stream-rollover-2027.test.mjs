import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadShardConfig, getAssignedShard, resolveStreamTargetDir, rawGitHubBase } from '../stream-shards.mjs';
import nextConfig from '../../next.config.mjs';

const config = loadShardConfig();
const creators = JSON.parse(fs.readFileSync(new URL('../../src/data/livers/liverConfigs.json', import.meta.url)));

test('2027 has one valid same-year shard for every configured creator', () => {
  assert.equal(Object.keys(creators).length, 23);
  assert.deepEqual(Object.keys(config.assignments).filter(key => key.startsWith('2027:')).sort(), Object.keys(creators).map(id => '2027:' + id).sort());
  for (const id of Object.keys(creators)) {
    const { shard } = getAssignedShard(id, 2027, config);
    assert.equal(shard.year, 2027);
    assert.equal(shard.branch, 'main');
    assert.match(shard.repo, /^VirtualBeing-Hub\/liver-streams-2027-[a-j]$/);
    const target = resolveStreamTargetDir(id, '2027_01_01_00_05_00', config, 'fixture-repos');
    assert.equal(target, path.join('fixture-repos', shard.repo.split('/')[1], 'public','data','streams',id,'2027_01_01_00_05_00'));
  }
});

test('new routes point to the same shard as the producer and preserve prior-year routes', async () => {
  const { beforeFiles: routes } = await nextConfig.rewrites();
  for (const [key, shardId] of Object.entries(config.assignments)) {
    const [year, id] = key.split(':');
    const source = '/data/streams/' + id + '/:streamId(' + year + '_[^/]+)/:path*';
    const matches = routes.filter(r => r.source === source);
    assert.equal(matches.length, 1, key);
    assert.equal(matches[0].destination, rawGitHubBase(config.shards[shardId].repo,config.shards[shardId].branch)+'/public/data/streams/'+id+'/:streamId/:path*');
  }
  assert.equal(getAssignedShard('sui', 2026, config).shardId, '2026-a');
  assert.equal(getAssignedShard('shiori', 2026, config).shardId, '2026-b');
  assert.equal(routes.filter(r => r.source === '/data/streams/:liver/streams.json').length, 1);
});


test('offline collector crosses year boundary with all creators mapped and local calendar dates', async () => {
  const os = await import('node:os');
  const { spawnSync } = await import('node:child_process');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sui-rollover-'));
  try {
    const scriptDir = path.join(root, 'scripts');
    const repos = path.join(root, 'repos');
    fs.mkdirSync(scriptDir);
    for (const file of ['sync_streams.mjs','stream-shards.mjs','stream-sync-helpers.mjs','liver-config.js','sync-songs.mjs','sync-stream-recaps.mjs']) {
      fs.copyFileSync(new URL('../' + file, import.meta.url), path.join(scriptDir,file));
    }
    fs.writeFileSync(path.join(root,'package.json'),'{"type":"module"}');
    fs.mkdirSync(path.join(root,'config'));
    fs.writeFileSync(path.join(root,'config','stream-shards.json'),JSON.stringify(config));
    for (const repo of [config.index,...Object.values(config.shards)]) {
      // The collector checks for a .git directory; deliberately use only an
      // empty marker with no remote. Never invoke the publish wrapper.
      fs.mkdirSync(path.join(repos,repo.repo.split('/').at(-1),'.git'),{recursive:true});
    }
    const isolated = {};
    for (const [id,creator] of Object.entries(creators)) {
      const source = path.join(root,'sources',id);
      fs.mkdirSync(source,{recursive:true});
      isolated[id] = { ...creator, sourceDirs:[source] };
    }
    fs.mkdirSync(path.join(root,'src','data','livers'),{recursive:true});
    fs.writeFileSync(path.join(root,'src','data','livers','liverConfigs.json'),JSON.stringify(isolated));
    fs.mkdirSync(path.join(root,'src','data','songs'),{recursive:true});
    fs.writeFileSync(path.join(root,'src','data','songs','title-corrections.json'),'[]');
    function fixture(id,day,time,title) {
      const dir = path.join(isolated[id].sourceDirs[0],day);
      fs.mkdirSync(dir,{recursive:true});
      const name = '录制-'+creators[id].bilibiliUid+'-'+day.replaceAll('_','')+'-'+time+'-920-'+title+'_merged';
      fs.writeFileSync(path.join(dir,name+'.xml'),'<i><d p="0,1">start</d><d p="120,1">end</d></i>');
      fs.writeFileSync(path.join(dir,name+'.srt'),'1\n00:00:00,000 --> 00:00:02,000\nfixture\n\n');
    }
    function collect() {
      const result = spawnSync(process.execPath,[path.join(scriptDir,'sync_streams.mjs'),'--all'],{
        cwd:root, env:{...process.env,TZ:'Asia/Shanghai',STREAM_REPOS_ROOT:repos,STREAM_SYNC_STATE_DIR:path.join(root,'state')}, encoding:'utf8',
      });
      assert.equal(result.status,0,result.stderr);
    }
    fixture('sui','2026_12_31','230000','old sample');
    collect();
    for (const creator of Object.values(isolated)) fs.mkdirSync(path.join(creator.sourceDirs[0],'2027_01_01'),{recursive:true});
    fixture('sui','2027_01_01','000500','new sample');
    fixture('shiori','2027_01_01','120000','new sample');
    collect();
    for (const [id,streamId] of [['sui','2026_12_31_23_00_00'],['sui','2027_01_01_00_05_00'],['shiori','2027_01_01_12_00_00']]) {
      const rows = JSON.parse(fs.readFileSync(path.join(repos,config.index.repo.split('/').at(-1),'public','data','streams',id,'streams.json')));
      const row = rows.find(x=>x.id===streamId);
      assert(row,'Missing index '+streamId);
      assert.equal(row.date,streamId.slice(0,10).replaceAll('_','-'));
      for (const asset of [row.xml,row.srt]) {
        assert(asset);
        const target = path.join(resolveStreamTargetDir(id,streamId,config,repos),path.basename(asset));
        assert(fs.existsSync(target),'Missing asset '+target);
      }
    }
  } finally {
    fs.rmSync(root,{recursive:true,force:true});
  }
});
