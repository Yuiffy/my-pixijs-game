"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  AppstoreOutlined,
  BarChartOutlined,
  CaretRightOutlined,
  FastForwardOutlined,
  HistoryOutlined,
  PauseOutlined,
  ReloadOutlined,
  RobotOutlined,
  SettingOutlined,
  TeamOutlined,
  UndoOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { AutoChessEngine } from "./core/gameEngine";
import type { RunSaveInfo, RunSaveIssue } from "./core/engine/runSave";
import {
  CAMPAIGN_ROUNDS,
  STARTERS,
  TRAITS,
  UNIT_DEFS,
  bookLevelForPlayerLevel,
  waveEffectiveValue,
  enemyTraitActivations,
  tierOddsForLevel,
} from "./core/gameData";
import type { OwnedUnit, RunUnitStats } from "./core/gameTypes";
import type { GameAction } from "./phaser/EngineBridge";
import {
  ActionButton,
  FONT,
  HudHeader,
  STAR_LABEL,
  StarForgeAction,
  UnitPortrait,
  countOwnedStars,
} from "./hud/shared";
import { BattleTraitBar } from "./hud/BattleTraits";
import { BattleInspector } from "./hud/BattleInspector";
import { EnemyFormationOverlay } from "./hud/EnemyFormationOverlay";
import { InterestInfo, ShopCard, ShopSheet } from "./hud/Shop";
import type { UnitTracking } from "./hud/useTrackedUnits";
import {
  BenchSheet,
  MobileAugments,
  MobileResult,
  Pager,
  TraitSheet,
} from "./hud/MobileSheets";

import type { MultiplayerBridge } from "./multiplayer/MultiplayerBridge";

type Props = {
  tracking: UnitTracking;
  onCodexOpen: () => void;
  onHistoryOpen: () => void;
  undoLabel: string | null;
  onReplay?: () => void;
  multiplayer?: MultiplayerBridge;
  engine: AutoChessEngine | null;
  savedRun: RunSaveInfo | null;
  saveIssue: RunSaveIssue;
  inspectedFighterId: string | null;
  enemyFormationOpen: boolean;
  onAction: (action: GameAction) => void;
  onBattleViewAction: (action: BattleViewAction) => void;
  onEnemyFormationOpenChange: (open: boolean) => void;
  autoplayEnabled: boolean;
  onAutoplayChange: (enabled: boolean) => void;
  onAutoplayStart: () => void;
  onSettingsOpen: () => void;
  battleSpeed: number;
  onBattleSpeedChange: () => void;
  battlePaused: boolean;
  onBattlePauseChange: (paused: boolean) => void;
};

export type BattleViewAction = "zoomOut" | "reset" | "zoomIn";
type SheetName = "shop" | "bench" | "traits" | null;
const MOBILE_VIEW_QUERY = "(max-width: 700px), (max-aspect-ratio: 25/28) and (max-width: 1200px), (pointer: coarse) and (max-width: 1200px)";

const compactStat = (value: number) => {
  const rounded = Math.round(value);
  if (rounded < 10_000) return rounded.toLocaleString();
  return `${(rounded / 1000).toFixed(rounded < 100_000 ? 1 : 0)}k`;
};

const perBattle = (stats: RunUnitStats, value: number) => value / Math.max(1, stats.battles);

function FinalRanking({
  label,
  title,
  entries,
  metric,
}: {
  label: string;
  title: string;
  entries: RunUnitStats[];
  metric: "damage" | "support" | "taken";
}) {
  return (
    <section className={`rift-final-ranking is-${metric}`}>
      <header><span>{label}</span><strong>{title}</strong></header>
      <div>
        {entries.length ? entries.map((stats, index) => {
          const unit = UNIT_DEFS[stats.unitId];
          const damage = perBattle(stats, stats.damageDealt);
          const healing = perBattle(stats, stats.healingDone);
          const shielding = perBattle(stats, stats.shieldingDone);
          const support = healing + shielding;
          const taken = perBattle(stats, stats.damageTaken);
          return (
            <article key={stats.unitId}>
              <b>{index + 1}</b>
              <span
                className="rift-final-ranking-portrait"
                style={{ background: unit.color, borderColor: unit.accent }}
              >
                <UnitPortrait unitId={stats.unitId} size={30} />
              </span>
              <div>
                <strong>{unit.name}</strong>
                <small>
                  {metric === "damage" && `${stats.battles} 战 · 场均 ${compactStat(damage)}`}
                  {metric === "support" && `治 ${compactStat(healing)} · 盾 ${compactStat(shielding)}`}
                  {metric === "taken" && `${stats.battles} 战 · 场均 ${compactStat(taken)}`}
                </small>
              </div>
              <em>{compactStat(metric === "damage" ? damage : metric === "support" ? support : taken)}</em>
            </article>
          );
        }) : <span className="rift-final-ranking-empty">本局没有记录</span>}
      </div>
    </section>
  );
}

export default function RiftHud({
  tracking,
  onCodexOpen,
  onHistoryOpen,
  undoLabel,
  onReplay,
  multiplayer,
  engine,
  savedRun,
  saveIssue,
  inspectedFighterId,
  enemyFormationOpen,
  onAction,
  onBattleViewAction,
  onEnemyFormationOpenChange,
  autoplayEnabled,
  onAutoplayChange,
  onAutoplayStart,
  onSettingsOpen,
  battlePaused,
  battleSpeed,
  onBattleSpeedChange,
  onBattlePauseChange,
}: Props) {
  const [sheet, setSheet] = useState<SheetName>(null);
  const [starterPage, setStarterPage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [battleTraitsCollapsed, setBattleTraitsCollapsed] = useState(false);
  const [gameUrl, setGameUrl] = useState("");
  const state = engine?.state;

  useEffect(() => {
    const query = window.matchMedia(MOBILE_VIEW_QUERY);
    const sync = () => setIsMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (state?.phase === "battle") setBattleTraitsCollapsed(isMobile);
  }, [isMobile, state?.phase]);

  useEffect(() => {
    if (enemyFormationOpen || state?.phase !== "preparation") setSheet(null);
  }, [enemyFormationOpen, state?.phase]);

  useEffect(() => {
    setGameUrl(`${window.location.origin}${window.location.pathname}`);
  }, []);

  if (!engine || !state) return null;

  const dispatch = (action: GameAction) => onAction(action);
  const undoButton = undoLabel && !multiplayer && state.phase === "preparation" && (
    <button
      className="rift-formation-undo"
      type="button"
      aria-label={`撤销${undoLabel}`}
      aria-keyshortcuts="Z"
      title={`撤销${undoLabel} (Z) · 买牌、刷新或升本后不能撤销`}
      onClick={() => dispatch({ type: "undo" })}
    >
      <UndoOutlined aria-hidden="true" /><span>撤销</span>
    </button>
  );
  const selected = state.selected
    ? (state.selected.zone === "board" ? state.board[state.selected.index] : state.bench[state.selected.index])
    : null;
  const ownedStars = (unitId: string) => countOwnedStars([...state.board, ...state.bench], unitId);
  const wave = engine.currentWave;
  const enemyValue = waveEffectiveValue(wave);
  const enemyTraits = enemyTraitActivations(wave.units)
    .map(({ id, level }) => `${TRAITS[id].name}${STAR_LABEL[level]}`)
    .join(" · ");
  const activeTraits = engine.getActiveTraits();
  const playerBattleTraits = multiplayer?.battleTraits.player ?? activeTraits.map(({ id, count, level }) => ({
    ...TRAITS[id],
    count,
    level,
  }));
  const enemyBattleTraits = multiplayer?.battleTraits.enemy ?? enemyTraitActivations(wave.units).map(({ id, count, level }) => ({
    ...TRAITS[id],
    count,
    level,
  }));
  const odds = tierOddsForLevel(state.playerLevel);
  const trackedOffers = state.shop.filter(id => id && tracking.tracked.some(unit => unit === id)).length;
  const starterIndex = Math.min(starterPage, Math.max(0, state.starterChoices.length - 1));

  if (state.phase === "title") {
    return (
      <div className="rift-dom-layer rift-dom-title" style={{ fontFamily: FONT }}>
        <HudHeader state={state} multiplayer={multiplayer} />
        <div className="rift-dom-title-body">
          <section className="rift-title-copy">
            <span className="rift-eyebrow">RIFT LINE // 16 WAVE EXPEDITION</span>
            <h1>裂隙<span>阵线</span></h1>
            <p>每一战都要重新回答同一个问题：<br />你愿意把资源押在谁身上？</p>
            <div className="rift-title-notes"><span>短局构筑</span><span>自动战斗</span><span>自由布阵</span></div>
            {isMobile && <button type="button" className="rift-mobile-codex" onClick={onCodexOpen}>战术图鉴 ↗</button>}
            <small className="rift-title-seed">战术种子 · {state.seed}</small>
          </section>
          <section className="rift-title-choice-panel">
            {savedRun && (
              <div className="rift-resume-run">
                <div>
                  <strong>未完成的远征</strong>
                  <span>第 {savedRun.round} 战 · 核心 {savedRun.hp} · {({ preparation: "整备", result: "结算", augment: "天赋选择", battle: "战斗已锁定" })[savedRun.phase]}</span>
                  {savedRun.phase === "battle" && <span>继续后重演本场战斗，不能返回整备。</span>}
                </div>
                <ActionButton tone="confirm" onClick={() => dispatch({ type: "resume" })}><HistoryOutlined aria-hidden="true" />继续远征</ActionButton>
              </div>
            )}
            {!multiplayer && saveIssue !== "unavailable" && <p className="rift-save-help">进度自动保存在当前浏览器，关闭后可继续远征。</p>}
            {saveIssue && <p className="rift-save-issue" role="status">{saveIssue === "incompatible" ? "已有存档与当前版本不兼容" : saveIssue === "invalid" ? "已有存档未通过完整性校验" : "浏览器存储不可用，本局暂未保存"}</p>}
            <div className="rift-play-mode-block">
              <span>01 / 游玩方式</span>
              <div className="rift-play-mode" role="group" aria-label="游玩方式">
                <button type="button" aria-pressed={!autoplayEnabled} onClick={() => onAutoplayChange(false)}><UserOutlined aria-hidden="true" /><span><strong>亲自指挥</strong><small>单人游玩</small></span></button>
                <button type="button" aria-pressed={autoplayEnabled} onClick={() => onAutoplayChange(true)}><RobotOutlined aria-hidden="true" /><span><strong>AI 观战</strong><small>全程托管</small></span></button>
              </div>
            </div>
            <div className="rift-section-heading"><span>02 / {savedRun ? "另启远征" : "接入协议"}</span><strong>{autoplayEnabled ? "为 AI 指定开局优势" : "选择你的第一笔优势"}</strong><small>协议会带来一名初始单位，并改变整局经济或战斗节奏。</small></div>
            <div className="rift-dom-choice-grid">
              {state.starterChoices.map((id, index) => {
                const starter = STARTERS.find((item) => item.id === id);
                if (!starter) return null;
                return (
                  <button key={id} className={`rift-dom-choice ${isMobile && index === starterIndex ? "active" : ""}`} style={{ "--choice-accent": starter.color } as CSSProperties} onClick={() => dispatch({ type: "starter", id })}>
                    <span className="rift-choice-index">0{index + 1}</span>
                    <div className="rift-dom-choice-portrait"><UnitPortrait unitId={starter.unit} size={68} /></div>
                    <small>{starter.subtitle}</small>
                    <strong>{starter.name}</strong>
                    <span>{starter.description}</span>
                    <em>{autoplayEnabled ? "选定并开始观战" : "接入协议"} <b>↗</b></em>
                  </button>
                );
              })}
            </div>
            {isMobile && <Pager index={starterIndex} total={state.starterChoices.length} onPrevious={() => setStarterPage(Math.max(0, starterIndex - 1))} onNext={() => setStarterPage(Math.min(state.starterChoices.length - 1, starterIndex + 1))} />}
            {autoplayEnabled && <ActionButton className="rift-ai-start" tone="confirm" onClick={onAutoplayStart}><RobotOutlined aria-hidden="true" />由 AI 自选协议并开局</ActionButton>}
          </section>
        </div>
      </div>
    );
  }

  if (state.phase === "gameover") {
    const cleared = state.finalWon || state.endlessUnlocked;
    const endlessRound = Math.max(0, state.round - CAMPAIGN_ROUNDS);
    const finalLineup = state.board.filter((unit): unit is OwnedUnit => Boolean(unit));
    const finalStats = Object.values(state.runStats)
      .filter((stats): stats is RunUnitStats => Boolean(stats));
    const top = (
      valueFor: (stats: RunUnitStats) => number,
    ) => [...finalStats]
      .filter((stats) => valueFor(stats) > 0)
      .sort((left, right) => valueFor(right) - valueFor(left) || left.unitId.localeCompare(right.unitId))
      .slice(0, 3);
    const damageTop = top((stats) => perBattle(stats, stats.damageDealt));
    const supportTop = top((stats) => perBattle(stats, stats.healingDone + stats.shieldingDone));
    const takenTop = top((stats) => perBattle(stats, stats.damageTaken));
    return (
      <div className="rift-dom-layer rift-dom-modal-phase" style={{ fontFamily: FONT }}>
        <HudHeader state={state} multiplayer={multiplayer} />
        <section className={`rift-dom-phase-card rift-final-report ${cleared ? "is-win" : "is-loss"}`}>
          <header className="rift-final-heading">
            <div>
              <span className="rift-eyebrow">RUN COMPLETE // {state.endlessUnlocked ? "ENDLESS" : state.finalWon ? "RIFT SEALED" : "LINE LOST"}</span>
              <h1>{state.endlessUnlocked ? "无限远征结束" : state.finalWon ? "裂隙已封闭" : "战线已失守"}</h1>
              <p>{state.endlessUnlocked
                ? `主线通关 · 坚持到无限第 ${endlessRound} 战`
                : state.finalWon ? `主线通关 · 已击败第 ${CAMPAIGN_ROUNDS} 战首领`
                  : state.round === CAMPAIGN_ROUNDS ? "未能突破终关首领。可在战绩中查看阵容和站位。" : "在战绩中查看阵容，调整下一局的站位和追牌。"}</p>
            </div>
            <div className="rift-final-stats">
              <span>到达战线 <b>第 {state.round} 战</b></span>
              <span>本局积分 <b>{state.score.toLocaleString()}</b></span>
              <span>本局战绩 <b>{state.victories} 胜 / {Math.max(0, state.round - state.victories)} 负</b></span>
            </div>
          </header>

          <div className="rift-final-build">
            <section className="rift-final-lineup">
              <header><span>FINAL LINEUP</span><strong>最终阵容 · {finalLineup.length} 人</strong></header>
              <div>
                {finalLineup.map((owned) => {
                  const unit = UNIT_DEFS[owned.id];
                  return (
                    <article key={owned.uid} style={{ "--unit-accent": unit.accent, "--unit-color": unit.color } as CSSProperties}>
                      <span><UnitPortrait unitId={owned.id} size={38} /></span>
                      <strong>{unit.name}</strong>
                      <small>{owned.star} 星</small>
                    </article>
                  );
                })}
              </div>
            </section>
            <section className="rift-final-traits">
              <header><span>ACTIVE SYNERGY</span><strong>最终羁绊 · {activeTraits.length} 组</strong></header>
              <div>
                {activeTraits.length
                  ? activeTraits.map((trait) => (
                    <span key={trait.id} style={{ "--trait-color": trait.color } as CSSProperties}>
                      <b>{trait.name}{STAR_LABEL[trait.level]}</b><small>{trait.count} 人</small>
                    </span>
                  ))
                  : <em>未激活羁绊</em>}
              </div>
            </section>
          </div>

          <div className="rift-final-leaderboards">
            <FinalRanking label="DAMAGE TOP 3" title="场均输出" entries={damageTop} metric="damage" />
            <FinalRanking label="SUPPORT TOP 3" title="场均治疗 / 护盾" entries={supportTop} metric="support" />
            <FinalRanking label="DAMAGE TAKEN TOP 3" title="场均承伤" entries={takenTop} metric="taken" />
          </div>

          <footer className="rift-final-footer">
            <div><span>维阿自走棋 · 裂隙阵线</span><a href={gameUrl || undefined} target="_blank" rel="noreferrer">{gameUrl || "正在读取当前网址..."}</a></div>
            <div className="rift-final-actions">
              {!multiplayer && <ActionButton onClick={onHistoryOpen}><HistoryOutlined aria-hidden="true" />查看战绩</ActionButton>}
              <ActionButton tone={cleared ? "confirm" : "danger"} onClick={() => dispatch({ type: "restart" })}><ReloadOutlined aria-hidden="true" />再来一局</ActionButton>
            </div>
          </footer>
        </section>
      </div>
    );
  }

  if (state.phase === "augment") return isMobile ? <MobileAugments engine={engine} onAction={dispatch} /> : null;
  if (state.phase === "result") {
    return isMobile
      ? <MobileResult engine={engine} onAction={dispatch} onReplay={onReplay} />
      : onReplay && (
        <div className="rift-dom-layer">
          <div className="rift-dom-world-frame">
            <button type="button" className="rift-replay-trigger" onClick={onReplay} aria-keyshortcuts="R" title="本场回放 (R)">本场回放 <kbd>R</kbd></button>
          </div>
        </div>
      );
  }

  const battleOverlay = state.phase === "battle" && state.battle && (
    <div className="rift-dom-world-frame">
      <BattleTraitBar
        labels={multiplayer?.battleLabels ?? undefined}
        playerTraits={playerBattleTraits}
        enemyTraits={enemyBattleTraits}
        collapsed={battleTraitsCollapsed}
        onToggle={() => setBattleTraitsCollapsed((current) => !current)}
      />
      <div className="rift-dom-battle-tools" style={{ fontFamily: FONT }}>
        {!multiplayer && (
          <>
            <button
              type="button"
              className="rift-speed-button"
              data-fast={battleSpeed > 1}
              aria-label={`切换战斗速度，当前 ${battleSpeed} 倍`}
              aria-keyshortcuts="B"
              title="战斗速度 1× / 2× / 3× (B)"
              onClick={onBattleSpeedChange}
            >{battleSpeed}×</button>
            <button
              type="button"
              className={`rift-pause-battle-button ${battlePaused ? "is-paused" : ""}`}
              aria-label={battlePaused ? "继续战斗" : "暂停战斗"}
              aria-pressed={battlePaused}
              aria-keyshortcuts="P"
              title={battlePaused ? "继续战斗 (P)" : "暂停战斗 (P)"}
              onClick={() => onBattlePauseChange(!battlePaused)}
            >
              {battlePaused ? <CaretRightOutlined aria-hidden="true" /> : <PauseOutlined aria-hidden="true" />}
            </button>
          </>
        )}
        {!multiplayer && <ActionButton className="rift-skip-battle-button" aria-label="快速结算当前战斗" aria-keyshortcuts="S" onClick={() => dispatch({ type: "skipBattle" })} title="快速结算当前战斗 (S)"><FastForwardOutlined aria-hidden="true" /><span className="rift-battle-tool-copy">快速结算</span><kbd>S</kbd></ActionButton>}
        <ActionButton className="rift-ranking-button" aria-label={state.battle.rankingOpen ? "收起统计" : "查看统计"} aria-expanded={state.battle.rankingOpen} aria-keyshortcuts="D" onClick={() => dispatch({ type: "rankingToggle" })} title={state.battle.rankingOpen ? "收起统计 (D)" : "查看统计 (D)"}><BarChartOutlined aria-hidden="true" /><span className="rift-battle-tool-copy">{state.battle.rankingOpen ? "收起统计" : "查看统计"}</span><kbd>D</kbd></ActionButton>
      </div>
      {battlePaused && !inspectedFighterId && (
        <div className="rift-battle-paused-status" role="status" aria-live="polite">
          <PauseOutlined aria-hidden="true" />
          <strong>战斗已暂停</strong>
        </div>
      )}
    </div>
  );

  return (
    <div className={`rift-dom-layer rift-phase-${state.phase}`} style={{ fontFamily: FONT }}>
      <HudHeader state={state} multiplayer={multiplayer} />
      {state.phase === "preparation" && (
        <>
          <div className="rift-dom-stage">
            <aside className="rift-dom-shop-desktop">
              <div className="rift-shop-heading"><div><span className="rift-eyebrow">TACTICAL SHOP</span><strong>战术商店</strong></div>{undoButton}<button className="rift-trait-planner-trigger" type="button" aria-label="阵容羁绊" title="羁绊与追牌" onClick={() => setSheet("traits")}><TeamOutlined />{tracking.tracked.length > 0 && <small>{tracking.tracked.length}</small>}</button><div className="rift-shop-level"><b>{bookLevelForPlayerLevel(state.playerLevel)} 本</b><small>{engine.isMaxPlayerLevel ? engine.isStarForgeUnlocked ? "升星工坊已接入" : "满本 · 可解锁工坊" : `下本还需 ${engine.upgradeCost} 金${state.upgradeDiscountCarry ? ` · 结转 ${state.upgradeDiscountCarry}` : ""}`}</small></div></div>
              {multiplayer && <p className="rift-match-prep-status">{multiplayer.me.hp <= 0 ? "已淘汰 · 可从房间面板观战" : multiplayer.me.ready ? "已准备 · 取消准备后可继续调整" : `剩余 ${multiplayer.seconds} 秒 · 全员准备后开战`}</p>}
              <div className="rift-shop-economy"><span>金币 <b>{state.gold}</b></span><span>结算金 <b>{engine.potentialBounty}</b></span><InterestInfo engine={engine} /><span>连胜 <b>{state.streak || "—"}</b></span></div>
              <div className="rift-tier-odds">{odds.map((chance, index) => <span key={index} className={`tier-${index + 1} ${chance ? "" : "is-muted"}`}><i>{index + 1}</i><b>{chance}%</b></span>)}</div>
              <div className="rift-shop-list">{state.shop.map((unitId, index) => <ShopCard tracked={tracking.tracked.some(id => id === unitId)} key={`${unitId}-${index}`} unitId={unitId} engine={engine} owned={unitId ? ownedStars(unitId) : { 1: 0, 2: 0, 3: 0 }} onBuy={() => dispatch({ type: "shop", index })} />)}</div>
              <div className="rift-dom-shop-actions"><StarForgeAction engine={engine} selected={selected} onAction={dispatch} /><ActionButton tone="lock" className={state.shopLocked ? "is-selected" : ""} onClick={() => dispatch({ type: "lock" })}><span>{state.shopLocked ? "已锁定" : "锁定商店"}</span><b>{state.shopLocked ? "ON" : ""}</b></ActionButton><ActionButton tone="economic" onClick={() => dispatch({ type: "reroll" })} disabled={!state.freeRerollCharges && state.gold < 1}><span>刷新</span><b>{state.freeRerollCharges ? `免费 ${state.freeRerollCharges}` : "1"}</b></ActionButton><ActionButton className="rift-auto-arrange-button" aria-label="推荐站位" aria-keyshortcuts="A" title="推荐站位 (A)" onClick={() => dispatch({ type: "autoArrange" })} disabled={!engine.boardCount}><AppstoreOutlined aria-hidden="true" /><span>推荐站位</span><b>A</b></ActionButton><ActionButton tone="confirm" className="rift-start-button" onClick={() => dispatch({ type: "battle" })} disabled={multiplayer ? multiplayer.busy || multiplayer.me.hp <= 0 : !engine.boardCount}><span>{multiplayer ? multiplayer.readyLabel : "开始战斗"}</span><b>SPACE</b></ActionButton></div>
              <footer>{activeTraits.length ? <><span className="rift-status-dot" />已激活 {activeTraits.map((trait) => `${trait.name}${STAR_LABEL[trait.level]}`).join(" · ")}</> : "上阵两名同名羁绊单位，开始构筑你的第一套答案"}</footer>
            </aside>
          </div>
          <section className={`rift-mobile-brief ${wave.tag === "normal" ? "" : `is-${wave.tag}`}`}>
            <div>
              <span className="rift-eyebrow">{wave.tag === "boss" ? "首领战" : wave.tag === "elite" ? "精英战" : "本轮部署"}</span>
              <strong>{multiplayer ? wave.name : `上阵 ${engine.boardCount}/${engine.boardCap} · 敌军 ${wave.units.length}`}</strong>
            </div>
            <p>{multiplayer
              ? multiplayer.me.ready ? "已准备 · 可取消准备" : `备战剩余 ${multiplayer.seconds} 秒`
              : (
<>
                {engine.boardCount < engine.boardCap ? `还可上阵 ${engine.boardCap - engine.boardCount} 人` : "人口已满"}
                {` · 敌军价值约 ${enemyValue} · 结算 ${engine.potentialBounty} 金`}<br />
                敌方羁绊：{enemyTraits || "未成型"}
              </>
)}</p>
            <button className="rift-compact-scout" onClick={() => onEnemyFormationOpenChange(true)}>敌方站位</button>
            <button onClick={() => setSheet("traits")}>查看羁绊 <b>↗</b></button>
          </section>
          <nav className="rift-dom-mobile-actions" aria-label="移动端战术操作"><ActionButton onClick={() => setSheet("shop")}><span className="rift-mobile-action-icon">◈</span><span>商店</span><b className={trackedOffers ? "rift-tracked-count" : ""}>{trackedOffers ? `★ ${trackedOffers}` : state.shop.filter(Boolean).length}</b></ActionButton><ActionButton onClick={() => setSheet("bench")}><span className="rift-mobile-action-icon">▦</span><span>备战席</span><b>{state.bench.filter(Boolean).length}/{state.bench.length}</b></ActionButton><ActionButton className="rift-auto-arrange-button" aria-label="推荐站位" aria-keyshortcuts="A" title="推荐站位 (A)" onClick={() => dispatch({ type: "autoArrange" })} disabled={!engine.boardCount}><AppstoreOutlined className="rift-mobile-action-icon" aria-hidden="true" /><span>推荐站位</span><b>A</b></ActionButton><ActionButton tone="danger" onClick={() => dispatch({ type: "sell" })} disabled={!selected}><span className="rift-mobile-action-icon">¥</span><span>出售</span><b>{selected ? `+${engine.getUnitSellValue(selected)}` : "—"}</b></ActionButton><ActionButton tone="confirm" onClick={() => dispatch({ type: "battle" })} disabled={multiplayer ? multiplayer.busy || multiplayer.me.hp <= 0 : !engine.boardCount}><span>{multiplayer ? multiplayer.readyLabel : "开战"}</span><b>SPACE</b></ActionButton></nav>
        </>
      )}
      {battleOverlay}
      {state.phase === "battle" && inspectedFighterId && <BattleInspector labels={multiplayer?.battleLabels ?? undefined} engine={engine} fid={inspectedFighterId} onSelect={fid => dispatch({ type: "inspectFighter", fid })} />}
      <div className="rift-mobile-session-controls" aria-label="对局控制">
        {multiplayer ? <button type="button" onClick={() => multiplayer.openPanel(true)}>房间 / 战报</button> : <a href="/game/autochess?mode=multiplayer">多人模式beta</a>}
        <button type="button" aria-pressed={autoplayEnabled} onClick={() => onAutoplayChange(!autoplayEnabled)} title={autoplayEnabled ? "关闭托管并接管" : "开启 AI 托管"}><RobotOutlined aria-hidden="true" /><span>{autoplayEnabled ? "接管" : "托管"}</span></button>
        {undoButton}
        <button type="button" aria-label="游戏设置" onClick={onSettingsOpen} title="游戏设置"><SettingOutlined aria-hidden="true" /></button>
        {state.phase === "battle" && (
          <div className="rift-battle-view-controls" aria-label="战场视图">
            <button type="button" onClick={() => onBattleViewAction("zoomOut")} aria-label="缩小战场" title="缩小战场">−</button>
            <button type="button" onClick={() => onBattleViewAction("reset")} aria-label="复位战场视图" title="复位战场视图">⌖</button>
            <button type="button" onClick={() => onBattleViewAction("zoomIn")} aria-label="放大战场" title="放大战场">+</button>
          </div>
        )}
      </div>
      {saveIssue === "unavailable" && <div className="rift-save-warning" role="status">本局自动保存失败</div>}
      {saveIssue === "conflict" && <div className="rift-save-warning" role="alert">其他页面已更新进度，本页不再保存。刷新后可读取最新进度。</div>}
      {enemyFormationOpen && state.phase === "preparation" && (
        <EnemyFormationOverlay
          engine={engine}
          enemyBoard={multiplayer?.match.mode === "versus" ? multiplayer.opponentBoard ?? [] : undefined}
          opponentName={multiplayer?.match.mode === "versus" ? engine.currentWave.name : undefined}
          onClose={() => onEnemyFormationOpenChange(false)}
        />
      )}
      {sheet === "shop" && <ShopSheet engine={engine} tracking={tracking} onClose={() => setSheet(null)} onAction={dispatch} />}
      {sheet === "bench" && <BenchSheet engine={engine} selected={selected} undoButton={undoButton} onClose={() => setSheet(null)} onAction={dispatch} />}
      {sheet === "traits" && <TraitSheet engine={engine} tracking={tracking} onClose={() => setSheet(null)} />}
    </div>
  );
}
