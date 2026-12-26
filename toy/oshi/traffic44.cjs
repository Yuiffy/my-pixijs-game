// Simultaneous travel around the living room, staircase and upper floor.
process.env.FIXED = '44';
const { roster, techNodes } = require('./sim.cjs');
require('./fixture.cjs')('traffic44', 'window.getHome=()=>house');
const { verify } = require('./verify.cjs');
verify(async ({ page, step, state, snap, assert }) => {
  const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
  const jobs = Object.fromEntries(roster.map((r) => [r, '休息']));
  const owned = roster;
  const layout = [
    { kind: 14, x: 23.5, z: 4.75, turn: 2 },
    { kind: 13, x: 28.25, z: 4.75, turn: 3 },
    { kind: 12, x: 21, z: -2.5, turn: 1 },
  ];
  const mixed = process.argv.includes('--mixed');
  if (mixed)
    Object.assign(jobs, {
      shiori: '采矿',
      sui: '冶炼',
      otter: '制造',
      mofu: '搬运',
      nana: '搬运',
      nagisa: '搬运',
      mizuki: '搬运',
    });
  const small = process.argv.includes('--small');
  const save = { owned, jobs, autoTeam: false, ...(small ? {} : { room: 2, homeTech: tech, layout }) };
  await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), save);
  await page.reload();
  await page.click('#base');
  await step(500);
  assert.equal((await state()).house.staff.length, 31);
  const data = await page.evaluate(
    ({ limit, menu }) => {
      const h = getHome(),
        all = Array.from(h.staff.values()),
        n = all.length;
      const idle = (w) => h.petting(w) || h.spar?.has(w.actor) || h.finish?.has(w.actor) || w.toss;
      let active = 0,
        stairs = 0,
        events = 0,
        near = 0,
        blocked = 0,
        worst = 0,
        closeToHero = 0,
        travel = 0,
        out = 0,
        busy = 0,
        upper = 0,
        stall = 0,
        pause = 0;
      const zone = new Array(8).fill(0),
        foot = new Array(n * n).fill(0),
        travelled = new Array(n).fill(0),
        stalls = new Array(n).fill(0),
        old = Array.from(all, (w) => w.actor.x);
      const sample = [];
      let slow = [];
      const corners = [];
      const squeeze = [];
      let models = 0,
        steps = 0;
      const dt = 1 / 24;
      for (let t = 0; t < 24 * limit; t++) {
        if (menu && t % 120 === 119) {
          stage.menu('base');
          stage.menu('house');
        }
        h.tick(dt);
        for (let i = 0; i < n; i++) {
          const w = all[i],
            a = w.actor,
            moving = !idle(w) && w.route.length;
          if ((old[i] <= 17.25 && a.x > 17.25) || (old[i] > 17.25 && a.x <= 17.25)) stairs++;
          old[i] = a.x;
          if (w.visit && !moving) busy++;
          if (!moving || a.pace > 0.18) stalls[i] = 0;
          else {
            stalls[i]++;
            if (stalls[i] > stall) {
              stall = stalls[i];
              slow = [
                a.role,
                Math.round(t / 24),
                +a.x.toFixed(3),
                +a.z.toFixed(3),
                +a.pace.toFixed(3),
                w.route.length,
                w.route[0].x,
                w.route[0].z,
              ];
            }
          }
          if (moving && a.pace > 0.04) {
            if (!h.free(a.x, a.z)) {
              out++;
              if (corners.length < 5)
                corners.push([t, a.role, +a.x.toFixed(3), +a.z.toFixed(3), w.route[0]?.x, w.route[0]?.z]);
            }
            active++;
            travel += a.pace * dt;
            travelled[i] += a.pace * dt;
            if (Math.hypot(a.x - h.player.x, a.z - h.player.z) < 0.45) closeToHero++;
          }
          if (i > 0 && a.x >= 20) upper++;
          for (let j = 0; j < i; j++) {
            const b = all[j].actor,
              k = i * n + j;
            if (idle(w) || idle(all[j])) {
              foot[k] = 0;
              continue;
            }
            const d = (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
            if (
              (moving || all[j].route.length) &&
              w.puppet.root.position.distanceTo(all[j].puppet.root.position) < 0.36
            ) {
              models++;
              if (a.x >= 14.2 && a.x <= 20.2) {
                steps++;
                if (steps % 12 === 1 && squeeze.length < 9) {
                  const who = (v) => [
                    v.actor.role,
                    ...[v.actor.x, v.actor.z, v.actor.pace].map((k) => +k.toFixed(2)),
                    ...v.route.slice(0, 3).map((p) => [+p.x.toFixed(2), +p.z.toFixed(2)]),
                  ];
                  squeeze.push([+(t / 24).toFixed(2), who(w), who(all[j])]);
                }
              }
            }
            if ((moving || all[j].route.length) && d < 0.52 ** 2) {
              near++;
              if (d < 0.36 ** 2) {
                if (foot[k] === 0) events++;
                blocked++;
                if (a.x >= 14.2 && a.x <= 20.2) pause++;
                zone[Math.max(0, Math.min(7, Math.floor((a.x + 15) / 10)))]++;
                foot[k]++;
                if (foot[k] > worst) {
                  worst = foot[k];
                  if (worst % 6 === 0)
                    sample.push([
                      Math.round(t / 24),
                      a.role,
                      b.role,
                      Math.round(a.x),
                      Math.round(a.z),
                      w.visit?.act,
                      all[j].visit?.act,
                    ]);
                }
              } else foot[k] = 0;
            } else foot[k] = 0;
          }
        }
      }
      return {
        events,
        models,
        steps,
        corners,
        squeeze,
        active,
        stairs,
        near,
        blocked,
        out,
        closeToHero,
        stairsHits: pause,
        stall: stall / 24,
        slow,
        worst: worst / 24,
        travel: Math.round(travel),
        zone,
        busy: busy / 24 / limit,
        upper: upper / 24 / limit,
        slowest: Math.round(Math.min(...travelled)),
        sample: sample.slice(-4),
      };
    },
    { limit: Number(process.argv.find((x) => /^\d+$/.test(x))) || 90, menu: process.argv.includes('--menu') },
  );
  console.log(JSON.stringify(data));
  assert(Number.isFinite(data.travel) && data.travel > 0);
  assert.equal(data.out, 0, 'room edges');
  assert(data.stall < 3.25, 'do not deadlock at the stair landing');
  if (!small && data.stairs > 6) assert(data.steps < 0.65 * data.stairs, 'room for people coming the other way');
});
