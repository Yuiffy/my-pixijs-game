import { formatVital } from "../core/vitals";
import { useEffect, useId, useRef, useState } from "react";
import type { UnitTracking } from "./useTrackedUnits";
import { matchesUnit } from "../core/rosterPlanning";
import type { CSSProperties, ReactNode } from "react";
import type { AutoChessEngine } from "../core/gameEngine";
import {
  CAMPAIGN_ROUNDS,
  AUGMENTS,
  SHOP_UNITS,
  type ShopUnitId,
  TRAITS,
  UNIT_DEFS,
  augmentTierForRound,
} from "../core/gameData";
import type {
  OwnedUnit,
  RankingMetric,
  Team,
  UnitLocation,
} from "../core/gameTypes";
import type { GameAction } from "../phaser/EngineBridge";
import {
  ActionButton,
  FONT,
  STAR_LABEL,
  StarForgeAction,
  UnitPortrait,
} from "./shared";

export function BenchSheet({ engine, selected, undoButton, onClose, onAction }: { engine: AutoChessEngine; selected: OwnedUnit | null; undoButton: ReactNode; onClose: () => void; onAction: (action: GameAction) => void }) {
  return (
    <Sheet title="备战席" eyebrow="ROSTER / 点击棋子再点目标格换位" onClose={onClose}>
      <div className="rift-sheet-bench-grid">{engine.state.bench.map((unit, index) => {
        const location: UnitLocation = { zone: "bench", index };
        const sellValue = unit ? engine.getUnitSellValue(unit) : 0;
        return <button key={index} className={engine.state.selected?.zone === "bench" && engine.state.selected.index === index ? "selected" : ""} onClick={() => onAction({ type: "slot", location })}>{unit ? <><span className="rift-dom-bench-portrait" style={{ borderColor: UNIT_DEFS[unit.id].accent, backgroundColor: UNIT_DEFS[unit.id].color }}><UnitPortrait unitId={unit.id} size={42} /></span><b>{UNIT_DEFS[unit.id].name}</b><span className="rift-bench-stars">{STAR_LABEL[unit.star]}</span><span className={`rift-bench-value ${sellValue > 5 ? "is-high" : ""}`} aria-label={`回收价值 ${sellValue} 金币`}><i aria-hidden="true" /><b>{sellValue}</b></span></> : <><span className="rift-empty-slot">+</span><small>空位</small></>}</button>;
      })}</div>
      <div className="rift-sheet-selection">{selected ? <><span className="rift-status-dot" />已选择 <b>{UNIT_DEFS[selected.id].name}</b> · 点击棋盘目标格可换位</> : "点击一个棋子开始布阵；右键棋子可快速回收"}</div>
      <div className="rift-sheet-bench-actions">
        {undoButton}
        {engine.isMaxPlayerLevel && <StarForgeAction engine={engine} selected={selected} onAction={onAction} />}
        <ActionButton tone="danger" disabled={!selected} onClick={() => onAction({ type: "sell" })}>出售选中棋子 <b>{selected ? `+${engine.getUnitSellValue(selected)}` : ""}</b></ActionButton>
      </div>
    </Sheet>
  );
}

export function TraitSheet({ engine, onClose, tracking }: { engine: AutoChessEngine; onClose: () => void; tracking: UnitTracking }) {
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filterId = useId();
  const traits = Object.values(TRAITS).map(trait => ({ trait, status: engine.getTraitStatus(trait.id) }))
    .filter(({ status }) => showAll || status.count > 0)
    .sort((left, right) => right.status.count - left.status.count);
  const deployed = new Set(engine.state.board.filter(Boolean).map(unit => unit!.id));
  const benched = new Set(engine.state.bench.filter(Boolean).map(unit => unit!.id));
  const offers = new Set(engine.state.shop);
  const matches = query ? SHOP_UNITS.filter(id => matchesUnit(id, query)) : [];
  const member = (id: ShopUnitId) => {
    const unit = UNIT_DEFS[id];
    const tracked = tracking.tracked.includes(id);
    return (
      <li key={id} className={deployed.has(id) ? "is-deployed" : benched.has(id) ? "is-benched" : "is-missing"}>
        <UnitPortrait unitId={id} size={30} />
        <span>{unit.name}{offers.has(id) && <em>在售</em>}</span>
        <b>{unit.cost} 费</b>
        <small>{deployed.has(id) ? "已上场" : benched.has(id) ? "替补席" : "未持有"}</small>
        <button type="button" className="rift-track-unit" aria-label={`追牌 ${unit.name}`} aria-pressed={tracked} onClick={() => tracking.toggle(id)}>
          {tracked ? "★" : "☆"}
        </button>
      </li>
    );
  };
  return (
    <Sheet title="羁绊与追牌" eyebrow="阵容规划" className="rift-planner-sheet" onClose={onClose}>
      <div className="rift-planner-tools">
        <input type="search" aria-label="搜索棋子" placeholder="角色名、羁绊或技能" value={search} onChange={event => setSearch(event.target.value)} />
        {query ? <button type="button" onClick={() => setSearch("")}>清除搜索</button> :
          <label className="rift-trait-filter" htmlFor={filterId}><input id={filterId} type="checkbox" checked={showAll} onChange={event => setShowAll(event.target.checked)} />全部羁绊</label>}
      </div>
      <div className="rift-tracking-list" aria-label="追牌清单">
        <span>{tracking.tracked.length ? "追牌" : "点 ☆ 追牌，商店出现时会标亮"}</span>
        {tracking.tracked.map(id => <button key={id} type="button" className={offers.has(id) ? "is-offered" : ""} aria-label={`取消追牌 ${UNIT_DEFS[id].name}`} onClick={() => tracking.toggle(id)}>{UNIT_DEFS[id].name} ×</button>)}
        {tracking.temporary && <span role="status">仅本页有效</span>}
      </div>
      <div className="rift-trait-planner">
        {query ? (matches.length ? <ul>{matches.map(member)}</ul> : <p>没有匹配的棋子，试试其他名字或羁绊。</p>) :
          !traits.length ? <p>暂无上阵棋子，勾选全部羁绊查看成员。</p> :
          traits.map(({ trait, status }) => {
          const next = trait.thresholds.find(threshold => threshold > status.count);
          const members = SHOP_UNITS.filter(id => UNIT_DEFS[id].traits.includes(trait.id))
            .sort((left, right) => Number(deployed.has(right)) - Number(deployed.has(left))
              || Number(benched.has(right)) - Number(benched.has(left)) || UNIT_DEFS[left].cost - UNIT_DEFS[right].cost);
          return (
            <details key={trait.id} style={{ "--trait-color": trait.color } as CSSProperties}>
              <summary><strong>{trait.name}</strong><span>{status.count} / {next || status.maxThreshold} 人</span><b>{status.active ? STAR_LABEL[status.level] : "未激活"}</b></summary>
              <p>{status.active ? trait.bonuses[status.level - 1] : trait.description}</p>
              {next && <p className="rift-trait-next">再上阵 {next - status.count} 名不同成员：{trait.bonuses[status.level]}</p>}
              <ul>{members.map(member)}</ul>
            </details>
          );
        })}
      </div>
    </Sheet>
  );
}

export function MobileAugments({ engine, onAction }: { engine: AutoChessEngine; onAction: (action: GameAction) => void }) {
  const choices = engine.state.augmentChoices.map(id => AUGMENTS.find(augment => augment.id === id)!);
  return (
    <section className="rift-mobile-augments" aria-label="局中天赋" style={{ fontFamily: FONT }}>
      <header><span>第 {engine.state.round} 战</span><h2>局中{choices[0]?.tier === "major" ? "大" : "小"}天赋</h2></header>
      <div className="rift-mobile-augment-choices">
        {choices.map((augment, index) => (
          <button type="button" key={augment.id} className="rift-mobile-augment-option" style={{ "--augment-color": augment.color } as CSSProperties} aria-label={`选择${augment.name}`} onClick={() => onAction({ type: "augment", index })}>
            <span className="rift-augment-icon" aria-hidden="true">{augment.icon}</span>
            <div><small>{augment.kicker}</small><strong>{augment.name}</strong></div>
            <p>{augment.description}</p>
            <span className="rift-augment-confirm">选择天赋 <b aria-hidden="true">↗</b></span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function MobileResult({ engine, onAction, onReplay }: { engine: AutoChessEngine; onAction: (action: GameAction) => void; onReplay?: () => void }) {
  const [team, setTeam] = useState<Team>("player");
  const { state } = engine;
  const { result, battle } = state;
  if (!result || !battle) return null;
  const rows = engine.getBattleRanking(team);
  const metric = battle.rankingMetric;
  const metricValue = (value: number) => (value < 1000 ? Math.round(value).toString() : `${(value / 1000).toFixed(1)}k`);
  const metricText = (value: number, fighter: (typeof rows)[number]["fighter"]) => {
    if (metric === "support") return `治 ${metricValue(fighter.healingDone)} · 盾 ${metricValue(fighter.shieldingDone)}`;
    return `${metric === "damage" ? "输出" : "承伤"} ${metricValue(value)}`;
  };
  const reward = result.won
    ? `+${result.income} 金币${result.upgradeDiscount ? ` · 升本费用 -${result.upgradeDiscount}` : ""}`
    : `核心 -${result.damage} · +${result.income} 金币${result.upgradeDiscount ? ` · 升本费用 -${result.upgradeDiscount}` : ""}`;
  const debrief = engine.getBattleDebrief();
  const campaignVictory = result.won
    && state.round === CAMPAIGN_ROUNDS
    && !state.endlessUnlocked;
  return (
    <div className="rift-dom-layer rift-phase-result" style={{ fontFamily: FONT }}>
      <main className={`rift-mobile-result ${result.won ? "is-win" : "is-loss"}`}>
        <section className="rift-mobile-result-summary">
          <div className="rift-result-caption">
            <span className="rift-eyebrow">{result.won ? "战斗结算 · 胜利" : "战斗结算 · 失利"}</span>
            {onReplay && <button type="button" className="rift-replay-trigger" onClick={onReplay}>本场回放</button>}
          </div>
          <h1>{result.headline}</h1>
          <p>{result.detail}</p>
          <strong>{reward}</strong>
          {debrief && (
            <aside className={`rift-mobile-result-debrief is-${debrief.tone}`} data-debrief-kind={debrief.kind}>
              <span>战术复盘</span>
              <strong>{debrief.title}</strong>
              <p>{debrief.detail}</p>
            </aside>
          )}
          <div className="rift-mobile-result-metrics" role="tablist" aria-label="统计指标">
            {(["damage", "support", "taken"] as RankingMetric[]).map((nextMetric) => (
              <button key={nextMetric} type="button" role="tab" aria-selected={metric === nextMetric} onClick={() => onAction({ type: "metric", metric: nextMetric })}>
                {nextMetric === "damage" ? "输出" : nextMetric === "support" ? "治疗/护盾" : "承伤"}
              </button>
            ))}
          </div>
        </section>
        <section className="rift-mobile-result-roster">
          <div className="rift-mobile-result-team-tabs" role="tablist" aria-label="阵容">
            <button type="button" role="tab" aria-selected={team === "player"} onClick={() => setTeam("player")}>我方阵容 <b>{battle.player.length}</b></button>
            <button type="button" role="tab" aria-selected={team === "enemy"} onClick={() => setTeam("enemy")}>敌方阵容 <b>{battle.enemy.length}</b></button>
          </div>
          <div className="rift-mobile-result-list">
            {rows.map(({ fighter, value }, index) => (
              <article key={fighter.fid} className={fighter.alive ? "" : "is-defeated"}>
                <span className="rift-mobile-result-rank">{index + 1}</span>
                <span className="rift-mobile-result-portrait" style={{ borderColor: UNIT_DEFS[fighter.unitId].accent, backgroundColor: UNIT_DEFS[fighter.unitId].color }}><UnitPortrait unitId={fighter.unitId} size={44} /></span>
                <div>
                  <strong>{UNIT_DEFS[fighter.unitId].name}<i>{"★".repeat(fighter.star)}</i></strong>
                  <small>血 {formatVital(fighter.hp)}/{Math.round(fighter.maxHp)} · 攻 {Math.round(fighter.attack)} · 甲 {Math.round(fighter.armor)}</small>
                </div>
                <span className="rift-mobile-result-value"><b>{metricText(value, fighter)}</b><small>{fighter.alive ? "存活" : "已击败"}</small></span>
              </article>
            ))}
          </div>
        </section>
        <div className={`rift-mobile-result-actions ${campaignVictory ? "is-campaign-clear" : ""}`}>
          {campaignVictory ? (
            <>
              <ActionButton tone="confirm" className="rift-mobile-result-finish" onClick={() => onAction({ type: "finishCampaign" })}>
                <span>完成远征</span><b>ENTER</b>
              </ActionButton>
              <ActionButton className="rift-mobile-result-endless" onClick={() => onAction({ type: "continueEndless" })}>
                <span>继续无限</span><b>第 17 战</b>
              </ActionButton>
            </>
          ) : (
            <ActionButton tone={result.won ? "confirm" : "danger"} className="rift-mobile-result-continue" onClick={() => onAction({ type: "resultContinue" })}>
              {engine.resultEndsRun ? "结束远征 · 查看总结" : augmentTierForRound(state.round) ? `继续 · 选择${augmentTierForRound(state.round) === "minor" ? "小" : "大"}天赋` : "继续 · 进入整备"}
            </ActionButton>
          )}
        </div>
      </main>
    </div>
  );
}

export function Sheet({ title, eyebrow, children, className = "", onClose }: { title: string; eyebrow: string; children: ReactNode; className?: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.setAttribute("closedby", "any");
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} className="rift-dom-sheet-backdrop" aria-label={title} onCancel={onClose}>
      <section className={`rift-dom-sheet ${className}`}>
        <header>
          <div><span className="rift-eyebrow">{eyebrow}</span><strong>{title}</strong></div>
          <button onClick={onClose} aria-label="关闭面板">关闭 <b>×</b></button>
        </header>
        {children}
      </section>
    </dialog>
  );
}

export function Pager({ index, total, onPrevious, onNext }: { index: number; total: number; onPrevious: () => void; onNext: () => void }) {
  return <div className="rift-dom-pager"><button onClick={onPrevious} disabled={index <= 0}>← 上一项</button><span>{total ? String(index + 1).padStart(2, "0") : "00"} / {String(total).padStart(2, "0")}</span><button onClick={onNext} disabled={index >= total - 1}>下一项 →</button></div>;
}
