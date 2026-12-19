import assert from "node:assert/strict";
import test from "node:test";
import { loadTypescriptModule } from "./helpers/load-typescript-module.mjs";

const { EngineBridge } = await loadTypescriptModule("src/components/autoChessGame/phaser/EngineBridge.ts");
const { RUN_SAVE_KEY, RunSaveStore } = await loadTypescriptModule("src/components/autoChessGame/core/engine/runSave.ts");
const { previewTraitAddition } = await loadTypescriptModule("src/components/autoChessGame/core/rosterPlanning.ts");
const { AutoChessAIController } = await loadTypescriptModule("src/components/autoChessGame/ai/AutoChessAI.ts");
const { AUGMENTS } = await loadTypescriptModule("src/components/autoChessGame/core/gameData.ts");
const memoryStorage = () => {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
};
const create = (storage = memoryStorage(), seed = 90601) => {
  const bridge = new EngineBridge(seed);
  bridge.setConsoleLogging(false);
  bridge.attachRunStorage(storage);
  return bridge;
};
const start = bridge => bridge.dispatch({ type: "starter", id: bridge.engine.state.starterChoices[0] });
const finishBattle = bridge => {
  for (let step = 0; step < 12000 && bridge.engine.state.phase === "battle"; step += 1) bridge.update(1 / 60);
  assert.equal(bridge.engine.state.phase, "result");
};

test("终关失败且仍有生命，结束远征且不能领取终关天赋或进入无限", () => {
  const storage = memoryStorage();
  const bridge = create(storage, 90616);
  start(bridge);
  bridge.engine.state.round = 16;
  bridge.engine.state.hp = 20;
  bridge.dispatch({ type: "battle" });
  finishBattle(bridge);
  assert.equal(bridge.engine.state.result.won, false);
  assert.ok(bridge.engine.state.hp > 0);
  assert.equal(bridge.engine.resultEndsRun, true);
  bridge.dispatch({ type: "resultContinue" });
  assert.equal(bridge.engine.state.phase, "gameover");
  assert.equal(bridge.engine.state.round, 16);
  assert.equal(bridge.engine.state.endlessUnlocked, false);
  assert.equal(bridge.engine.state.finalWon, false);
  assert.equal(storage.getItem(RUN_SAVE_KEY), null);
  const score = bridge.engine.state.score;
  bridge.dispatch({ type: "resultContinue" });
  bridge.dispatch({ type: "augment", index: 0 });
  assert.equal(bridge.engine.state.score, score);
  assert.equal(bridge.engine.state.phase, "gameover");
});

test("购买、合成再卖出均不能提高成绩或终局资产", () => {
  const bridge = create();
  start(bridge);
  const { engine } = bridge;
  const beforeGold = engine.state.gold;
  const beforeScore = engine.state.score;
  engine.state.shop = ["nori", "nori", "nori", null, null];
  for (let index = 0; index < 3; index += 1) bridge.dispatch({ type: "shop", index });
  const unitIndex = engine.state.board.findIndex(unit => unit?.id === "nori");
  assert.equal(engine.state.board[unitIndex].star, 2);
  bridge.dispatch({ type: "sell", location: { zone: "board", index: unitIndex } });
  assert.equal(engine.state.gold, beforeGold);
  assert.equal(engine.state.score, beforeScore);
});

test("准备阶段续局保留金币、阵容、商店锁定、双随机流和未来商店", () => {
  const storage = memoryStorage();
  const first = create(storage);
  start(first);
  first.dispatch({ type: "shop", index: 0 });
  first.dispatch({ type: "lock" });
  const before = first.engine.getSimulationSnapshot();
  const restored = create(storage, 42);
  assert.equal(restored.engine.state.phase, "title");
  assert.equal(restored.savedRun.phase, "preparation");
  restored.dispatch({ type: "resume" });
  const after = restored.engine.getSimulationSnapshot();
  for (const key of ["gold", "board", "bench", "shop", "shopLocked", "score", "seed", "enemySeed"]) {
    assert.deepEqual(after.state[key], before.state[key], key);
  }
  for (const key of ["uid", "randomState", "shopRandomState", "shopSequenceCounts"]) assert.deepEqual(after[key], before[key], key);
  first.dispatch({ type: "reroll" });
  restored.dispatch({ type: "reroll" });
  assert.deepEqual(restored.engine.state.shop, first.engine.state.shop);
  assert.equal(restored.engine.state.gold, first.engine.state.gold);
});

test("战斗中续局从开战点重演，同一战结算和随机流一致", () => {
  const storage = memoryStorage();
  const first = create(storage, 90603);
  start(first);
  first.dispatch({ type: "battle" });
  first.advance(700);
  assert.equal(first.engine.state.phase, "battle");
  const restored = create(storage);
  assert.equal(restored.savedRun.phase, "battle");
  restored.dispatch({ type: "resume" });
  assert.equal(restored.engine.state.battle.elapsed, 0);
  assert.equal(restored.battlePaused, true);
  restored.setBattlePaused(false);
  finishBattle(first);
  finishBattle(restored);
  assert.deepEqual(restored.engine.state.result, first.engine.state.result);
  assert.equal(restored.engine.state.score, first.engine.state.score);
  assert.equal(restored.engine.getRandomState(), first.engine.getRandomState());
});

test("后台不规则计时与续局重演保持相同战况，不能靠重开改变结果", () => {
  const storage = memoryStorage();
  const first = create(storage, 90603);
  start(first);
  first.dispatch({ type: "shop", index: 0 });
  first.dispatch({ type: "battle" });
  const restored = create(storage);
  first.update(1 / 144);
  first.setBackgroundBattleEnabled(true, 1000);
  first.setHidden(true, 1000);
  let now = 1000;
  for (let tick = 0; tick < 1000 && first.engine.state.phase === "battle"; tick += 1) {
    now += [137, 503, 17, 251][tick % 4];
    first.updateBackground(now);
  }
  assert.equal(first.engine.state.phase, "result");
  restored.dispatch({ type: "resume" });
  const locked = restored.engine.getSimulationSnapshot();
  const location = { zone: "board", index: locked.state.board.findIndex(Boolean) };
  assert.ok(location.index >= 0);
  for (const action of [
    { type: "shop", index: 1 }, { type: "reroll" }, { type: "buyXp" },
    { type: "sell", location },
    { type: "move", from: location, to: { zone: "bench", index: 0 } },
  ]) restored.dispatch(action);
  const after = restored.engine.getSimulationSnapshot();
  for (const key of ["board", "bench", "shop", "gold", "playerLevel"]) assert.deepEqual(after.state[key], locked.state[key], key);
  restored.setBattlePaused(false);
  finishBattle(restored);
  assert.deepEqual(restored.engine.state.result, first.engine.state.result);
  assert.equal(restored.engine.state.score, first.engine.state.score);
  assert.equal(restored.engine.getRandomState(), first.engine.getRandomState());
  for (const team of ["player", "enemy"]) {
    const combatStats = bridge => bridge.engine.state.battle[team].map(({ fid, hp, alive, damageDealt }) => ({ fid, hp, alive, damageDealt }));
    assert.deepEqual(combatStats(restored), combatStats(first));
  }
});

test("结算和天赋续局不重发收入、不重抽选项或推进两次", () => {
  const storage = memoryStorage();
  const first = create(storage, 90604);
  start(first);
  first.engine.state.round = 2;
  first.dispatch({ type: "battle" });
  finishBattle(first);
  const result = structuredClone(first.engine.state.result);
  const gold = first.engine.state.gold;
  const restoredResult = create(storage);
  restoredResult.dispatch({ type: "resume" });
  assert.equal(restoredResult.engine.state.phase, "result");
  assert.equal(restoredResult.engine.state.gold, gold);
  assert.deepEqual(restoredResult.engine.state.result, result);
  assert.doesNotThrow(() => restoredResult.renderTextState());
  restoredResult.dispatch({ type: "resultContinue" });
  assert.equal(restoredResult.engine.state.phase, "augment");
  const choices = [...restoredResult.engine.state.augmentChoices];
  const restoredAugment = create(storage);
  restoredAugment.dispatch({ type: "resume" });
  assert.deepEqual(restoredAugment.engine.state.augmentChoices, choices);
  assert.equal(restoredAugment.engine.state.gold, gold);
  restoredAugment.dispatch({ type: "augment", index: 0 });
  assert.equal(restoredAugment.engine.state.round, 3);
  restoredAugment.dispatch({ type: "augment", index: 0 });
  assert.equal(restoredAugment.engine.state.round, 3);
});

test("损坏、旧版本和不可写的存储不会阻断开局", () => {
  const storage = memoryStorage();
  storage.setItem(RUN_SAVE_KEY, "{broken");
  const damaged = create(storage);
  assert.equal(damaged.savedRun, null);
  assert.equal(damaged.saveIssue, "invalid");
  start(damaged);
  assert.equal(damaged.engine.state.phase, "preparation");
  const envelope = JSON.parse(storage.getItem(RUN_SAVE_KEY));
  storage.setItem(RUN_SAVE_KEY, JSON.stringify({ ...envelope, schema: 999 }));
  const incompatible = new RunSaveStore(storage);
  assert.equal(incompatible.load(), null);
  assert.equal(incompatible.issue, "incompatible");
  storage.setItem(RUN_SAVE_KEY, JSON.stringify({ ...envelope, payload: envelope.payload.replace('"gold":', '"invalidGold":') }));
  const corrupted = new RunSaveStore(storage);
  assert.equal(corrupted.load(), null);
  assert.equal(corrupted.issue, "invalid");
  const unavailable = create({ ...memoryStorage(), setItem: () => { throw new Error("quota"); } });
  start(unavailable);
  assert.equal(unavailable.engine.state.phase, "preparation");
  assert.equal(unavailable.saveIssue, "unavailable");
});

test("另启远征覆盖当前存档，重新开始清除旧检查点", () => {
  const storage = memoryStorage();
  const first = create(storage);
  start(first);
  const second = create(storage, 75);
  start(second);
  assert.equal(new RunSaveStore(storage).load().snapshot.state.seed, 75);
  second.dispatch({ type: "restart" });
  assert.equal(second.savedRun, null);
  assert.equal(storage.getItem(RUN_SAVE_KEY), null);
});

test("羁绊购买预览区分升档、重复成员与只能进入替补席", () => {
  const board = Array(24).fill(null);
  ["rift_stalker", "pako", "nightin"].forEach((id, index) => { board[index] = { id, uid: index + 1, star: 1 }; });
  const open = previewTraitAddition(board, "sui_bird", 4).find(entry => entry.id === "mystic");
  assert.deepEqual([open.count, open.nextCount, open.level, open.nextLevel, open.advances, open.deploysImmediately], [3, 4, 1, 2, true, true]);
  const full = previewTraitAddition(board, "sui_bird", 3).find(entry => entry.id === "mystic");
  assert.equal(full.advances, true);
  assert.equal(full.deploysImmediately, false);
  assert.equal(previewTraitAddition(board, "pako", 4).find(entry => entry.id === "mystic").advances, false);
});

test("角色战况忽略无效目标，切换统计或离开战斗时关闭", () => {
  const bridge = create();
  start(bridge);
  bridge.dispatch({ type: "battle" });
  const fid = bridge.engine.state.battle.player[0].fid;
  bridge.inspectFighter("missing");
  assert.equal(bridge.inspectedFighterId, null);
  bridge.inspectFighter(fid);
  assert.equal(bridge.inspectedFighterId, fid);
  bridge.dispatch({ type: "rankingToggle" });
  assert.equal(bridge.inspectedFighterId, null);
  bridge.inspectFighter(fid);
  assert.equal(bridge.engine.state.battle.rankingOpen, false);
  finishBattle(bridge);
  assert.equal(bridge.inspectedFighterId, null);
});

test("无限模式同档仅剩一个新天赋时仍可保存并续局", () => {
  const storage = memoryStorage();
  const first = create(storage);
  start(first);
  first.engine.state.round = 22;
  first.engine.state.endlessUnlocked = true;
  first.engine.state.augments = AUGMENTS.filter(augment => augment.tier === "minor").slice(0, 5).map(augment => augment.id);
  first.dispatch({ type: "battle" });
  finishBattle(first);
  first.dispatch({ type: "resultContinue" });
  assert.equal(first.engine.state.augmentChoices.length, 1);
  const restored = create(storage);
  assert.equal(restored.saveIssue, null);
  restored.dispatch({ type: "resume" });
  assert.deepEqual(restored.engine.state.augmentChoices, first.engine.state.augmentChoices);
});

test("控制台续局入口拒绝无存档或重复恢复，并公开标题页操作", () => {
  const storage = memoryStorage();
  const first = create(storage);
  const freshAi = new AutoChessAIController(first);
  assert.equal(freshAi.continueRun().ok, false);
  start(first);
  const restored = create(storage);
  const ai = new AutoChessAIController(restored);
  assert.ok(ai.help().flow.includes("continueRun()"));
  assert.ok(JSON.parse(restored.renderTextState()).availableActions.some(action => action.includes("继续远征")));
  assert.equal(ai.continueRun().ok, true);
  assert.equal(ai.continueRun().ok, false);
});

test("旧整备标签页不能覆盖已锁定的战斗，重开也不能清掉新存档", () => {
  const storage = memoryStorage();
  const first = create(storage);
  start(first);
  const old = create(storage);
  old.dispatch({ type: "resume" });
  first.dispatch({ type: "battle" });
  const locked = storage.getItem(RUN_SAVE_KEY);
  old.dispatch({ type: "reroll" });
  assert.equal(old.saveIssue, "conflict");
  assert.equal(storage.getItem(RUN_SAVE_KEY), locked);
  old.dispatch({ type: "restart" });
  assert.equal(storage.getItem(RUN_SAVE_KEY), locked);
  assert.equal(old.savedRun.phase, "battle");
  old.dispatch({ type: "resume" });
  assert.equal(old.engine.state.phase, "battle");
  assert.equal(old.battlePaused, true);
});

test("标题页继续前重读进度，旧战斗结束不能复活已清除的战局", () => {
  const storage = memoryStorage();
  const first = create(storage);
  start(first);
  const title = create(storage);
  first.dispatch({ type: "battle" });
  title.dispatch({ type: "resume" });
  assert.equal(title.engine.state.phase, "battle");
  title.dispatch({ type: "restart" });
  finishBattle(first);
  assert.equal(first.saveIssue, "conflict");
  assert.equal(storage.getItem(RUN_SAVE_KEY), null);
});

test("普通利息和理财Ⅱ都正确计算保息余量和下一档", async () => {
  const { interestForGold } = await loadTypescriptModule("src/components/autoChessGame/core/interest.ts");
  for (const level of [0, 1, 2]) {
    for (let gold = 0; gold <= 120; gold++) {
      const { income, spare, needed } = interestForGold(gold, level);
      const step = level < 2 ? 5 : 4;
      const cap = level < 2 ? 4 : 20;
      assert.equal(income, Math.min(cap, Math.floor(gold / step)));
      assert.equal(interestForGold(gold - spare, level).income, income);
      if (income) assert.equal(interestForGold(gold - spare - 1, level).income, income - 1);
      if (income === cap) assert.equal(needed, null);
      else {
        assert.equal(interestForGold(gold + needed - 1, level).income, income);
        assert.equal(interestForGold(gold + needed, level).income, income + 1);
      }
    }
  }
});

test("低上限护盾不会削掉已有高额护盾或扣减辅助贡献", () => {
  const bridge = create();
  start(bridge);
  bridge.dispatch({ type: "battle" });
  const { engine } = bridge;
  const fighter = engine.state.battle.player[0];
  fighter.shield = fighter.maxHp * 0.5;
  fighter.shieldPeak = fighter.shield;
  fighter.shieldingDone = 0;
  const original = fighter.shield;
  assert.equal(engine.grantShield(fighter, fighter, 30, 0.18), 0);
  assert.equal(fighter.shield, original);
  assert.equal(fighter.shieldPeak, original);
  assert.equal(fighter.shieldingDone, 0);
  fighter.shield = 0;
  assert.ok(engine.grantShield(fighter, fighter, 30, 0.18) > 0);
  assert.equal(fighter.shieldingDone, fighter.shield);
  assert.equal(fighter.shieldPeak, fighter.shield);
});

test("旧版负护盾贡献的结算可续打，校验仍拒绝其他异常数值", () => {
  const storage = memoryStorage();
  const first = create(storage);
  start(first);
  first.dispatch({ type: "battle" });
  finishBattle(first);
  const store = new RunSaveStore(storage);
  const checkpoint = store.load();
  const s = checkpoint.snapshot.state;
  const fighter = s.battle.player[0];
  fighter.shieldingDone = -22.37;
  s.runStats[fighter.unitId].shieldingDone = -14;
  store.write(checkpoint);
  const restored = create(storage);
  assert.equal(restored.saveIssue, null);
  restored.dispatch({ type: "resume" });
  assert.equal(restored.engine.state.battle.player[0].shieldingDone, 0);
  assert.equal(restored.engine.state.runStats[fighter.unitId].shieldingDone, 0);
  assert.deepEqual(restored.engine.state.result, s.result);
  fighter.damageDealt = -1;
  store.write(checkpoint);
  assert.equal(create(storage).saveIssue, "invalid");
});

test("点选与切换统计不重写存档，点第二格完成移动后仍可恢复", () => {
  const storage = memoryStorage();
  let writes = 0;
  const first = create({ ...storage, setItem: (key, value) => { writes++; storage.setItem(key, value); } });
  start(first);
  const from = first.engine.state.board.findIndex(Boolean);
  const to = first.engine.state.board.findIndex(unit => !unit);
  const unit = first.engine.state.board[from];
  const count = writes;
  first.dispatch({ type: "slot", location: { zone: "board", index: from } });
  assert.equal(writes, count);
  first.dispatch({ type: "slot", location: { zone: "board", index: to } });
  assert.equal(writes, count + 1);
  const restored = create(storage);
  restored.dispatch({ type: "resume" });
  assert.deepEqual(restored.engine.state.board[to], unit);
  first.dispatch({ type: "battle" });
  finishBattle(first);
  const done = writes;
  first.dispatch({ type: "metric", metric: "support" });
  assert.equal(writes, done);
});

const { BEST_SCORE_KEY } = await loadTypescriptModule("src/components/autoChessGame/core/engine/state.ts");
const { HISTORY_KEY, HISTORY_LIMIT, readHistory, recordRun } = await loadTypescriptModule("src/components/autoChessGame/core/runHistory.ts");

const withStorage = (storage, run) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  try {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
    run();
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  }
};

test("战绩只在终局记录，保留最近 12 局的站位快照并过滤损坏的条目", () => {
  const storage = memoryStorage();
  withStorage(storage, () => {
    const bridge = create(storage);
    assert.equal(recordRun(bridge.engine.state), false);
    start(bridge);
    const { state } = bridge.engine;
    const checkpoint = storage.getItem(RUN_SAVE_KEY);
    assert.equal(recordRun(state), false);
    state.phase = "gameover";
    state.round = 18;
    state.endlessUnlocked = true;
    state.victories = 14;
    state.augments = [AUGMENTS[0].id];
    for (let i = 1; i <= 14; i++) {
      state.seed = i;
      state.score = 500 + i;
      assert.equal(recordRun(state), true);
    }
    const records = readHistory();
    assert.equal(records.length, HISTORY_LIMIT);
    assert.deepEqual(records.map(entry => entry.seed), [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
    assert.equal(records[0].cleared, true);
    assert.deepEqual(records[0].augments, state.augments);
    assert.deepEqual(records[0].board, state.board.map(unit => unit && ({ id: unit.id, star: unit.star })));
    assert.equal(storage.getItem(RUN_SAVE_KEY), checkpoint);
    const good = records[0];
    const badBoard = good.board.slice();
    badBoard[7] = { id: "missing-unit", star: 1 };
    storage.setItem(HISTORY_KEY, JSON.stringify([
      null, { ...good, starter: "unknown" }, { ...good, time: Number.MAX_SAFE_INTEGER },
      { ...good, board: badBoard }, { ...good, augments: ["fake"] }, { ...good, score: -10 }, good,
    ]));
    assert.deepEqual(readHistory(), [good]);
    storage.setItem(HISTORY_KEY, "{broken");
    assert.deepEqual(readHistory(), []);
    assert.equal(recordRun(state), true);
    assert.equal(readHistory().length, 1);
  });
});

test("存储被禁用时读取空战绩，保存失败不会中断结算", () => {
  const denied = () => { throw Error("Storage denied"); };
  withStorage({ getItem: denied, setItem: denied }, () => {
    const bridge = create();
    start(bridge);
    bridge.engine.state.phase = "gameover";
    assert.deepEqual(readHistory(), []);
    assert.equal(recordRun(bridge.engine.state), false);
  });
});

test("旧页面结束远征时不会把其他页面刷新过的最高分降回去", () => {
  const storage = memoryStorage();
  withStorage(storage, () => {
    const bridge = create(storage);
    start(bridge);
    bridge.dispatch({ type: "battle" });
    finishBattle(bridge);
    bridge.engine.state.hp = 0;
    storage.setItem(BEST_SCORE_KEY, "8888888");
    bridge.dispatch({ type: "resultContinue" });
    assert.equal(bridge.engine.state.phase, "gameover");
    assert.equal(bridge.engine.state.bestScore, 8888888);
    assert.equal(storage.getItem(BEST_SCORE_KEY), "8888888");
  });
});

test("不请求文字快照的指令依然触发状态和进度保存，兼容默认 API", () => {
  const storage = memoryStorage();
  const bridge = create(storage);
  const events = [];
  bridge.onEvent = event => events.push(event.type);
  const enabled = bridge.dispatch({ type: "starter", id: bridge.engine.state.starterChoices[0] });
  assert.equal(enabled.phase, "preparation");
  events.length = 0;
  const original = bridge.renderTextState;
  bridge.renderTextState = () => { throw Error("Unexpected serialization"); };
  assert.equal(bridge.dispatch({ type: "lock" }, { includeState: false }), null);
  assert.ok(events.includes("state"));
  bridge.renderTextState = original;
  const restored = create(storage);
  restored.dispatch({ type: "resume" });
  assert.equal(restored.engine.state.shopLocked, true);
});

test("增量日志兼容头部裁剪、多次无新增读取和新一战重新编号", () => {
  const bridge = create();
  start(bridge);
  bridge.dispatch({ type: "battle" });
  bridge.engine.recordBattleControl("起始事件");
  const before = bridge.getBattleLog(1000);
  assert.ok(before.length >= 2);
  const battle = bridge.engine.state.battle;
  const count = before.length;
  bridge.engine.recordBattleControl("测试事件 A");
  bridge.engine.recordBattleControl("测试事件 B");
  battle.eventLog.splice(0, 2);
  for (let i = 0; i < 5; i++) {
    assert.equal(bridge.getTraceStats().battleEvents, count + 2);
    assert.deepEqual(bridge.getBattleLog(2).map(event => event.message), ["测试事件 A", "测试事件 B"]);
  }
  bridge.skipBattle();
  bridge.dispatch({ type: "resultContinue" });
  const previous = bridge.getTraceStats().battleEvents;
  bridge.dispatch({ type: "battle" });
  assert.equal(bridge.getTraceStats().battleEvents, previous + bridge.engine.state.battle.eventLog.length);
  assert.equal(bridge.getBattleLog(1)[0].round, 2);
});

test("单人倍速在前台、后台与暂停时共用固定战斗步长", () => {
  const bridge = create();
  start(bridge);
  bridge.dispatch({ type: "battle" });
  const battle = bridge.engine.state.battle;
  for (const invalid of [0, 4, -1, 0.5, NaN, Infinity]) assert.equal(bridge.setBattleSpeed(invalid), 1);
  for (const speed of [1, 2, 3]) {
    const before = battle.elapsed;
    bridge.setBattleSpeed(speed);
    for (let i = 0; i < 10; i++) bridge.update(1 / 60);
    assert.ok(Math.abs(battle.elapsed - before - speed / 6) < 1e-6);
    assert.equal(bridge.getState().interface.battleSpeed, speed);
  }
  bridge.setBattlePaused(true);
  bridge.setBattleSpeed(2);
  const paused = battle.elapsed;
  bridge.update(0.05);
  assert.equal(battle.elapsed, paused);
  bridge.setBackgroundBattleEnabled(true, 1000);
  bridge.setHidden(true, 1000);
  bridge.updateBackground(5000);
  assert.equal(battle.elapsed, paused);
  bridge.setBattlePaused(false);
  assert.equal(bridge.updateBackground(5500), 500);
  assert.ok(Math.abs(battle.elapsed - paused - 1) < 1e-6);
});

test("途中换速和不规则帧率不改变战斗结果、全员统计、奖励或随机流", () => {
  for (const seed of [90603, 90605, 122021, 122032]) {
    const storage = memoryStorage();
    const first = create(storage, seed);
    start(first);
    first.dispatch({ type: "shop", index: 0 });
    first.dispatch({ type: "shop", index: 1 });
    first.dispatch({ type: "battle" });
    const replay = create(storage);
    replay.dispatch({ type: "resume" });
    replay.setBattlePaused(false);
    finishBattle(first);
    for (let frame = 0; frame < 4000 && replay.engine.state.phase === "battle"; frame++) {
      if (frame % 37 === 0) replay.setBattleSpeed([1, 2, 3][frame % 3]);
      replay.update([1 / 144, 1 / 60, 0.042, 0.05][frame % 4]);
    }
    const a = first.engine.getSimulationSnapshot();
    const b = replay.engine.getSimulationSnapshot();
    for (const key of ["result", "runStats", "score", "gold", "hp", "victories", "streak"]) {
      assert.deepEqual(a.state[key], b.state[key], seed + " " + key);
    }
    assert.equal(a.randomState, b.randomState);
    assert.equal(a.shopRandomState, b.shopRandomState);
    assert.equal(a.state.battle.elapsed, b.state.battle.elapsed);
  }
});

const { BattleReplay } = await loadTypescriptModule("src/components/autoChessGame/phaser/BattleReplay.ts");

test("战斗回放可逐帧回看、慢放、跳转和重播，全程保留原始结算与存档", () => {
  for (const seed of [1, 23, 90603, 122021]) {
    const storage = memoryStorage();
    const bridge = create(storage, seed);
    start(bridge);
    bridge.dispatch({ type: "shop", index: 0 });
    bridge.dispatch({ type: "shop", index: 1 });
    bridge.dispatch({ type: "battle" });
    assert.equal(bridge.replayStart, null);
    bridge.skipBattle();
    const settled = bridge.engine.getSimulationSnapshot();
    const saved = storage.getItem(RUN_SAVE_KEY);
    assert.ok(bridge.replayStart);
    const replay = new BattleReplay(bridge.replayStart, settled.state.battle);
    assert.equal(replay.bridge.engine.state.phase, "battle");
    replay.seek(0.5);
    const early = replay.bridge.engine.getSimulationSnapshot();
    assert.equal(replay.time, 0.5);
    replay.tick(0.05);
    assert.equal(replay.time, 0.5);
    replay.seek(replay.duration);
    assert.ok(replay.ended);
    assert.equal(replay.playing, false);
    replay.seek(0.5);
    assert.deepEqual(replay.bridge.engine.getSimulationSnapshot(), early);
    replay.cycleSpeed();
    replay.cycleSpeed();
    assert.equal(replay.speed, 0.5);
    replay.toggle();
    replay.tick(0.1);
    assert.equal(replay.time, 0.55);
    replay.cycleSpeed();
    replay.cycleSpeed();
    assert.equal(replay.speed, 2);
    for (let i = 0; i < 2000 && !replay.ended; i++) replay.tick([0.017, 0.05, 0.009][i % 3]);
    assert.ok(replay.ended);
    const final = replay.bridge.engine.getSimulationSnapshot();
    assert.deepEqual(final.state.result, settled.state.result);
    assert.deepEqual(final.state.runStats, settled.state.runStats);
    assert.equal(final.randomState, settled.randomState);
    assert.equal(final.shopRandomState, settled.shopRandomState);
    replay.toggle();
    assert.equal(replay.time, 0);
    assert.equal(replay.playing, true);
    assert.deepEqual(bridge.engine.getSimulationSnapshot(), settled);
    assert.equal(storage.getItem(RUN_SAVE_KEY), saved);
    const restored = create(storage);
    restored.dispatch({ type: "resume" });
    assert.ok(restored.replayStart);
    const recovered = new BattleReplay(restored.replayStart, restored.engine.state.battle);
    recovered.seek(recovered.duration);
    assert.deepEqual(recovered.bridge.engine.state.result, settled.state.result);
    restored.dispatch({ type: "resultContinue" });
    assert.equal(restored.replayStart, null);
  }
});

test("回放数据损坏或空间不足只影响回放，原有结算仍可续打", () => {
  const storage = memoryStorage();
  const bridge = create(storage);
  start(bridge);
  bridge.dispatch({ type: "battle" });
  bridge.skipBattle();
  const store = new RunSaveStore(storage);
  const save = store.load();
  assert.ok(save.replayStart);
  const brokenLog = structuredClone(save);
  brokenLog.snapshot.state.battle.eventLog = [null, { id: 1, type: "defeat", target: {}, time: 1, message: "" }];
  assert.ok(store.write(brokenLog));
  assert.deepEqual(store.load().snapshot.state.battle.eventLog, []);
  delete brokenLog.snapshot.state.battle.eventLog;
  assert.ok(store.write(brokenLog));
  const restored = create(storage);
  restored.dispatch({ type: "resume" });
  assert.equal(restored.engine.state.phase, "result");
  assert.deepEqual(restored.engine.state.result, save.snapshot.state.result);
  assert.deepEqual(restored.engine.state.battle.eventLog, []);
  save.replayStart.state.round++;
  store.write(save);
  const valid = store.load();
  assert.equal(valid.replayStart, undefined);
  assert.equal(valid.snapshot.state.phase, "result");
  const smallStore = new RunSaveStore({
    ...storage,
    setItem: (key, value) => {
      if (value.includes("replayStart")) throw Error("Quota exceeded");
      storage.setItem(key, value);
    },
  });
  assert.ok(smallStore.write(save));
  assert.equal(smallStore.issue, null);
  assert.deepEqual(smallStore.load().snapshot.state.result, valid.snapshot.state.result);
  assert.equal(smallStore.load().replayStart, undefined);
});

test("不足一点的生命仍可存活，结算、单位详情和文字状态不显示零血", async () => {
  const { formatVital } = await loadTypescriptModule("src/components/autoChessGame/core/vitals.ts");
  const bridge = create(memoryStorage(), 2);
  start(bridge);
  const { state } = bridge.engine;
  bridge.dispatch({ type: "sell", location: { zone: "board", index: state.board.findIndex(Boolean) } });
  bridge.dispatch({ type: "shop", index: 0 });
  bridge.dispatch({ type: "battle" });
  bridge.skipBattle();
  const fighter = state.battle.player[0];
  assert.ok(fighter.alive && fighter.hp > 0 && fighter.hp < 1);
  assert.equal(formatVital(fighter.hp), "<1");
  assert.equal(formatVital(0), "0");
  assert.equal(formatVital(135.8), "136");
  assert.equal(bridge.getState().battle.playerUnits[0].hp, fighter.hp);
  fighter.shield = 0.42;
  fighter.shieldPeak = 5.52;
  fighter.abilityShield = 0.33;
  fighter.abilityShieldPeak = 0.44;
  const unit = bridge.getState().battle.playerUnits[0];
  assert.equal(unit.shield, 0.42);
  assert.equal(unit.shieldPeak, 6);
  assert.equal(unit.abilityShield, 0.33);
  assert.equal(unit.abilityShieldPeak, 0.44);
});

test("手动换位和误回收可逐步撤销，保留棋子身份、金钱、锁店和两条随机流", () => {
  const storage = memoryStorage();
  const bridge = create(storage);
  const ai = new AutoChessAIController(bridge);
  start(bridge);
  const before = bridge.engine.getSimulationSnapshot();
  const from = { zone: "board", index: before.state.board.findIndex(Boolean) };
  const to = { zone: "bench", index: 0 };
  bridge.dispatch({ type: "slot", location: from });
  assert.equal(bridge.undoLabel, null);
  bridge.dispatch({ type: "slot", location: to });
  assert.equal(bridge.undoLabel, "换位");
  assert.equal(bridge.engine.boardCount, 0);
  bridge.dispatch({ type: "sell", location: to });
  assert.ok(bridge.engine.state.gold > before.state.gold);
  assert.equal(bridge.undoLabel, "回收");
  bridge.dispatch({ type: "lock" });
  assert.ok(ai.undo().ok);
  assert.deepEqual(bridge.engine.state.bench[0], before.state.board[from.index]);
  assert.equal(bridge.engine.state.gold, before.state.gold);
  assert.equal(bridge.engine.state.shopLocked, true);
  assert.ok(bridge.getState().availableActions.includes("Z 撤销换位"));
  assert.equal(bridge.engine.state.selected, null);
  assert.ok(ai.undo().ok);
  assert.equal(ai.undo().ok, false);
  const after = bridge.engine.getSimulationSnapshot();
  for (const key of ["board", "bench", "shop", "gold", "score"]) assert.deepEqual(after.state[key], before.state[key], key);
  for (const key of ["randomState", "shopRandomState", "shopSequenceCounts", "uid"]) assert.deepEqual(after[key], before[key], key);
  const fresh = create(storage);
  fresh.dispatch({ type: "resume" });
  assert.deepEqual(fresh.engine.state.board, before.state.board);
  assert.equal(fresh.engine.state.gold, before.state.gold);
  assert.equal(fresh.undoLabel, null);
});

test("自动站位可还原，经济、战斗、托管及其他标签页的进度不可逆转", () => {
  for (const next of ["shop", "reroll", "buyXp", "starForge", "battle", "autoplay", "resume", "conflict"]) {
    const storage = memoryStorage();
    const bridge = create(storage);
    start(bridge);
    const { state } = bridge.engine;
    state.gold = 65;
    const from = { zone: "board", index: state.board.findIndex(Boolean) };
    const to = { zone: "board", index: from.index === 0 ? 23 : 0 };
    bridge.dispatch({ type: "move", from, to });
    assert.equal(bridge.undoLabel, "换位");
    const placed = structuredClone(state.board);
    bridge.dispatch({ type: "autoArrange" });
    if (bridge.undoLabel === "推荐站位") {
      bridge.dispatch({ type: "undo" });
      assert.deepEqual(state.board, placed);
    }
    if (next === "autoplay") {
      bridge.setAutoplayEnabled(true);
      bridge.setAutoplayEnabled(false);
    } else if (next === "resume") {
      const resumed = create(storage);
      resumed.dispatch({ type: "resume" });
      assert.equal(resumed.undoLabel, null);
      assert.deepEqual(resumed.engine.state.board, placed);
      continue;
    } else if (next === "conflict") {
      const other = create(storage);
      other.dispatch({ type: "resume" });
      other.dispatch({ type: "reroll" });
      bridge.syncRunStorage();
      assert.equal(bridge.saveIssue, "conflict");
    } else if (next === "shop") bridge.dispatch({ type: "shop", index: 0 });
    else bridge.dispatch({ type: next });
    const locked = storage.getItem(RUN_SAVE_KEY);
    const snapshot = bridge.engine.getSimulationSnapshot();
    assert.equal(bridge.undoLabel, null, next);
    bridge.dispatch({ type: "undo" });
    assert.equal(storage.getItem(RUN_SAVE_KEY), locked);
    assert.deepEqual(bridge.engine.getSimulationSnapshot(), snapshot, next);
  }
});

test("撤销记录限制最近十二步，不对未执行的移动计步，拒绝覆盖不一致的棋盘", () => {
  const bridge = create();
  start(bridge);
  const { state } = bridge.engine;
  const original = state.board.findIndex(Boolean);
  const slot = index => ({ zone: "board", index });
  for (let step = 1; step <= 13; step++) {
    bridge.dispatch({ type: "move", from: slot((original + step - 1) % 24), to: slot((original + step) % 24) });
  }
  bridge.dispatch({ type: "clearSelection" });
  bridge.dispatch({ type: "sell" });
  for (let step = 1; step <= 12; step++) {
    assert.equal(bridge.undoLabel, "换位");
    bridge.dispatch({ type: "undo" });
  }
  assert.equal(bridge.undoLabel, null);
  assert.equal(state.board.findIndex(Boolean), (original + 1) % 24);
  bridge.dispatch({ type: "sell", location: slot((original + 1) % 24) });
  state.gold += 10;
  const paid = state.gold;
  bridge.dispatch({ type: "undo" });
  assert.equal(state.gold, paid);
  assert.equal(bridge.engine.boardCount, 0);
});
