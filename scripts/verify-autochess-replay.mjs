import assert from "node:assert/strict";
import { loadTypescriptModule } from "./tests/helpers/load-typescript-module.mjs";

const load = file => loadTypescriptModule("src/components/autoChessGame/" + file + ".ts");
const { EngineBridge } = await load("phaser/EngineBridge");
const { BattleReplay } = await load("phaser/BattleReplay");
const { AutoChessAutopilot, LIVE_AUTOPILOT_BATTLE_STEP_HZ } = await load("ai/AutoChessAutopilot");
const { RunSaveStore, RUN_SAVE_KEY } = await load("core/engine/runSave");
const [runs = "1", seed = "122001", level = "veteran", limit = "40"] = process.argv.slice(2);
const styles = ["balanced", "survival", "highroll"];
const memory = (initial = null) => {
  const entries = new Map([[RUN_SAVE_KEY, initial]]);
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
};
const setup = (value, storage) => {
  const bridge = new EngineBridge(value, 1, { battleStepHz: LIVE_AUTOPILOT_BATTLE_STEP_HZ });
  bridge.setConsoleLogging(false);
  bridge.attachRunStorage(storage);
  return bridge;
};
function compare(bridge, replay) {
  const a = bridge.engine.getSimulationSnapshot();
  const b = replay.engine.getSimulationSnapshot();
  for (const key of ["randomState", "shopRandomState", "shopSequenceCounts", "uid"]) assert.deepEqual(a[key], b[key], key);
  for (const key of ["phase", "round", "hp", "score", "result", "gold", "board", "bench", "shop", "shopLocked", "runStats", "augmentChoices", "augments"]) {
    assert.deepEqual(a.state[key], b.state[key], key);
  }
}

function play(value, style) {
  const storage = memory();
  const store = new RunSaveStore(storage);
  const bridge = setup(value, storage);
  const ai = new AutoChessAutopilot(bridge, "evolution", {}, style, level === "oracle" ? "oracle" : "normal", 60, undefined, true, level, true);
  assert.ok(ai.startFromTitle());
  let lastReviewedRound = 0;
  const stats = { seed: value, style, level, battles: 0, checks: 0, peakSize: 0, wins: 0, reviews: 0 };
  for (let i = 1; i <= 10000; i++) {
    const { phase, round } = bridge.engine.state;
    if (phase === "gameover") {
      assert.equal(storage.getItem(RUN_SAVE_KEY), null);
      return stats;
    }
    const data = storage.getItem(RUN_SAVE_KEY);
    const save = store.load();
    assert.ok(save && !bridge.saveIssue, JSON.stringify({ value, round, phase, issue: store.issue, bridgeIssue: bridge.saveIssue }));
    stats.checks++;
    stats.peakSize = Math.max(stats.peakSize, data.length);
    assert.equal(save.resumeBattle, phase === "battle");
    if (phase === "battle" || phase === "result" || phase === "augment") {
      const replay = setup(1, memory(data));
      replay.dispatch({ type: "resume" });
      if (phase === "battle") {
        assert.equal(replay.battlePaused, true);
        replay.setBattlePaused(false);
        assert.ok(bridge.skipBattle().skipped);
        // Vary frame cadence on the resumed copy, then finish via the normal skip action.
        for (let frame = 0; frame < 60; frame++) {
          if (frame % 20 === 0) replay.setBattleSpeed(1 + ((round + frame) % 3));
          replay.update([0.016, 0.05, 0.009][frame % 3]);
        }
        if (replay.engine.state.phase === "battle") assert.ok(replay.skipBattle().skipped);
        stats.battles++;
        if (bridge.engine.state.result.won) stats.wins++;
      }
      compare(bridge, replay);
      if (phase === "result" && round !== lastReviewedRound && process.env.AUTOCHESS_VERIFY_REVIEW === "1") {
        lastReviewedRound = round;
        assert.ok(replay.replayStart, "Missing replay at seed " + value + ", round " + round);
        const review = new BattleReplay(replay.replayStart, replay.engine.state.battle);
        review.seek(review.duration * 0.6);
        review.seek(review.duration * 0.25);
        review.seek(review.duration);
        compare(bridge, review.bridge);
        for (const team of ["player", "enemy"]) {
          const statsFor = unit => [unit.fid, unit.alive, unit.hp, unit.damageDealt, unit.healingDone, unit.shieldingDone, unit.damageTaken];
          assert.deepEqual(review.bridge.engine.state.battle[team].map(statsFor), bridge.engine.state.battle[team].map(statsFor));
        }
        assert.equal(storage.getItem(RUN_SAVE_KEY), data);
        stats.reviews++;
      }
      if (phase === "battle") continue;
      if (stats.battles >= Number(limit)) return stats;
    }
    ai.tick(i * 1000);
  }
  throw new Error("Run stalled at seed " + value);
}

for (let i = 0; i < Number(runs); i++) {
  const value = Number(seed) + i;
  const stats = play(value, styles[value % styles.length]);
  console.log(JSON.stringify(stats));
}
