import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import { InfoCircleOutlined } from "@ant-design/icons";
import type { AutoChessEngine } from "../core/gameEngine";
import { resolveUnitPortrait, useCharacterStyle } from "../core/characterStyle";
import { previewTraitAddition } from "../core/rosterPlanning";
import { interestForGold } from "../core/interest";
import {
  TRAITS,
  UNIT_DEFS,
  describeAbilityStarGrowth,
  describeEnergyRecovery,
  tierOddsForLevel,
} from "../core/gameData";
import type { GameAction } from "../phaser/EngineBridge";
import {
  ActionButton,
  StarForgeAction,
  UnitPortrait,
  countOwnedStars,
  ownedLabel,
  type OwnedStars,
} from "./shared";
import type { UnitTracking } from "./useTrackedUnits";
import { Sheet } from "./MobileSheets";
import { useShopDetailPosition } from "./useShopDetailPosition";

type ShopCardProps = {
  unitId: string | null;
  engine: AutoChessEngine;
  owned: OwnedStars;
  tracked: boolean;
  onBuy: () => void;
  detailDisclosure?: {
    expanded: boolean;
    onToggle: () => void;
  };
};

export function ShopCard({ unitId, engine, owned, tracked, onBuy, detailDisclosure }: ShopCardProps) {
  const [showDesktopDetail, setShowDesktopDetail] = useState(false);
  const hideDetailTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(hideDetailTimer.current), []);
  const detailId = useId();
  const characterStyle = useCharacterStyle();
  const { detailRef, anchorRef, container } = useShopDetailPosition(showDesktopDetail && !detailDisclosure, unitId);
  if (!unitId) return <div className="rift-dom-shop-card empty">已征募</div>;
  const def = UNIT_DEFS[unitId as keyof typeof UNIT_DEFS];
  const portrait = resolveUnitPortrait(def.id, characterStyle);
  const totalOwned = owned[1] + owned[2] + owned[3];
  const mergeStar = owned[1] >= 2 ? (owned[2] >= 2 ? 3 : 2) : null;
  const canStore = engine.canStoreUnit(def.id);
  const affordable = engine.state.gold >= def.cost && canStore;
  const role = def.title.split(" · ").at(-1) || def.title;
  const abilityGrowth = describeAbilityStarGrowth(def);
  const showDetail = detailDisclosure ? detailDisclosure.expanded : showDesktopDetail;
  const traitPreview = previewTraitAddition(engine.state.board, def.id, engine.boardCap);
  const goldAfter = engine.state.gold - def.cost;
  const finance = traitPreview.find(entry => entry.id === "finance" && entry.deploysImmediately);
  const interestAfter = affordable ? interestForGold(goldAfter, finance?.nextLevel ?? engine.getTraitStatus("finance").level).income : null;
  const traitTags = def.traits.map((id) => {
    const trait = TRAITS[id];
    const status = engine.getTraitStatus(id);
    const preview = traitPreview.find(entry => entry.id === id)!;
    const willActivate = Boolean(
      affordable
      && preview.advances,
    );
    return { id, trait, status, willActivate };
  });
  const orderedTraits = [...traitTags].sort((left, right) => Number(right.willActivate) - Number(left.willActivate)
    || Number(right.status.active) - Number(left.status.active));
  const detail = (
    <div ref={detailRef} id={detailId} className={`rift-shop-card-detail ${detailDisclosure ? "" : "is-floating"}`} role={detailDisclosure ? "region" : "tooltip"} aria-label={detailDisclosure ? `${def.name}详情` : undefined}>
      <div className="rift-detail-head"><span className="rift-eyebrow">UNIT BRIEF / TIER {def.tier}</span><strong>{def.name}</strong><small>{def.title}</small></div>
      <div className="rift-purchase-preview">
        {interestAfter !== null ? (
          <>
            <span>买后余 {goldAfter} 金</span>
            <span className={interestAfter < engine.interestIncome ? "is-loss" : ""}>利息 {engine.interestIncome} → {interestAfter}</span>
            <strong>{mergeStar ? `合成 ${mergeStar} 星` : engine.boardCount < engine.boardCap ? "直接上阵" : "进入备战席"}</strong>
          </>
        ) : (
          <>
            {goldAfter < 0 && <span>还差 {-goldAfter} 金</span>}
            {!canStore && <span>备战席已满</span>}
          </>
        )}
      </div>
      <div className="rift-detail-tags">{traitTags.map(({ id, trait, status, willActivate }) => <i key={id} className={`rift-trait-tag ${status.active ? "is-active" : ""} ${willActivate ? "is-next" : ""}`} style={{ "--tag-color": trait.color } as CSSProperties}>{trait.name}</i>)}</div>
      {traitPreview.filter(entry => entry.advances).map(entry => <p className="rift-trait-preview" key={entry.id}>{entry.deploysImmediately ? "购买并上阵" : "待上阵，需调整人口或站位"}：{TRAITS[entry.id].name} {entry.count} → {entry.nextCount} 人 · {entry.level} → {entry.nextLevel} 档</p>)}
      <div className="rift-detail-stats"><span>生命 <b>{def.hp}</b></span><span>攻击 <b>{def.attack}</b></span><span>护甲 <b>{def.armor}</b></span><span>射程 <b>{def.range}</b></span></div>
      <div className="rift-detail-skill"><span>技能 · {def.abilityName}</span><p>{def.abilityDescription}{abilityGrowth && <><br />星级成长：{abilityGrowth}</>}</p></div>
      {def.passiveName && def.passiveDescription && <div className="rift-detail-passive"><span>被动 · {def.passiveName}</span><p>{def.passiveDescription}</p></div>}
      <small className="rift-detail-energy">{def.energyProfile.name} · {describeEnergyRecovery(def.energyProfile)}</small>
    </div>
  );
  return (
    <div
      ref={anchorRef}
      className={`rift-shop-card-wrap ${detailDisclosure ? "is-inspectable" : ""} ${showDetail ? "is-detail-open" : ""}`}
      onMouseEnter={detailDisclosure ? undefined : () => {
        clearTimeout(hideDetailTimer.current);
        setShowDesktopDetail(true);
      }}
      onMouseLeave={detailDisclosure ? undefined : () => {
        hideDetailTimer.current = setTimeout(() => setShowDesktopDetail(false), 120);
      }}
    >
      <button
        type="button"
        className={`rift-dom-shop-card ${tracked ? "is-tracked" : ""} ${totalOwned > 0 ? "has-owned" : ""} ${affordable ? "" : "disabled"} tier-card-${def.tier}`}
        onClick={onBuy}
        onFocus={detailDisclosure ? undefined : () => {
          clearTimeout(hideDetailTimer.current);
          setShowDesktopDetail(true);
        }}
        onBlur={detailDisclosure ? undefined : () => setShowDesktopDetail(false)}
        disabled={!affordable}
        aria-label={`购买${def.name}，${def.cost}金币，${def.abilityName}${tracked ? "，追牌" : ""}${mergeStar ? `，买入升${mergeStar}星` : ""}`}
        aria-describedby={!detailDisclosure && showDetail ? detailId : undefined}
      >
        <div className="rift-shop-card-accent" />
        {tracked && <span className="rift-track-marker" aria-hidden="true">★</span>}
        <div className={`rift-dom-portrait ${portrait.portraitStyle === "sprite" ? "is-sprite" : ""}`} style={{ borderColor: def.accent, backgroundColor: def.color }}><UnitPortrait unitId={unitId as keyof typeof UNIT_DEFS} size={portrait.portraitStyle === "sprite" ? 60 : 46} /></div>
        <div className="rift-dom-shop-copy"><strong>{def.name}</strong><span>{role} · {def.abilityName}</span><div>{orderedTraits.map(({ id, trait, status, willActivate }) => <i key={id} className={`rift-trait-tag ${status.active ? "is-active" : ""} ${willActivate ? "is-next" : ""}`} style={{ "--tag-color": trait.color } as CSSProperties} title={willActivate ? `上阵后可提升${trait.name}羁绊` : trait.description}>{trait.name}</i>)}</div></div>
        <div className="rift-shop-card-meta">{mergeStar ? <small className="rift-merge-label">升 {mergeStar} 星</small> : totalOwned > 0 && <small className="rift-shop-owned">{ownedLabel(owned)}</small>}<b className="rift-dom-cost">{def.cost}</b></div>
      </button>
      {detailDisclosure && (
        <button
          type="button"
          className="rift-shop-card-info"
          aria-label={`${showDetail ? "收起" : "查看"}${def.name}详情`}
          aria-controls={detailId}
          aria-expanded={showDetail}
          title={`${showDetail ? "收起" : "查看"}${def.name}详情`}
          onClick={detailDisclosure.onToggle}
        >
          <InfoCircleOutlined aria-hidden="true" />
        </button>
      )}
      {showDetail && (detailDisclosure || !container ? detail : createPortal(detail, container))}
    </div>
  );
}

export function ShopSheet({ engine, onClose, onAction, tracking }: { engine: AutoChessEngine; tracking: UnitTracking; onClose: () => void; onAction: (action: GameAction) => void }) {
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const ownedStars = (unitId: string) => countOwnedStars([...engine.state.board, ...engine.state.bench], unitId);
  const selected = engine.state.selected
    ? (engine.state.selected.zone === "board"
        ? engine.state.board[engine.state.selected.index]
        : engine.state.bench[engine.state.selected.index])
    : null;
  const dispatch = (action: GameAction) => {
    if (action.type === "shop" || action.type === "reroll") setDetailIndex(null);
    onAction(action);
  };
  return (
    <Sheet title="战术商店" eyebrow="SHOP / 五张随机单位" className="rift-dom-sheet-shop" onClose={onClose}>
      <div className="rift-sheet-summary"><span>金币 <b>{engine.state.gold}</b></span><InterestInfo engine={engine} compact />{engine.state.upgradeDiscountCarry > 0 && <span>减费结转 <b>{engine.state.upgradeDiscountCarry}</b></span>}<span>概率 <b>{tierOddsForLevel(engine.state.playerLevel).filter(Boolean).map((chance, index) => `${index + 1}费 ${chance}%`).join(" · ")}</b></span></div>
      <div className="rift-sheet-shop-list">{engine.state.shop.map((unitId, index) => <ShopCard tracked={tracking.tracked.some(id => id === unitId)} key={`${unitId}-${index}`} unitId={unitId} engine={engine} owned={unitId ? ownedStars(unitId) : { 1: 0, 2: 0, 3: 0 }} onBuy={() => dispatch({ type: "shop", index })} detailDisclosure={{ expanded: detailIndex === index, onToggle: () => setDetailIndex((current) => (current === index ? null : index)) }} />)}</div>
      <div className="rift-dom-sheet-grid"><StarForgeAction engine={engine} selected={selected} onAction={dispatch} /><ActionButton tone="lock" className={engine.state.shopLocked ? "is-selected" : ""} onClick={() => dispatch({ type: "lock" })}>{engine.state.shopLocked ? "已锁定" : "锁定商店"}</ActionButton><ActionButton tone="economic" onClick={() => dispatch({ type: "reroll" })} disabled={!engine.state.freeRerollCharges && engine.state.gold < 1}>刷新 · {engine.state.freeRerollCharges ? `免费 ${engine.state.freeRerollCharges}` : 1}</ActionButton></div>
    </Sheet>
  );
}

export function InterestInfo({ engine, compact = false }: { engine: AutoChessEngine; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const financeLevel = engine.getTraitStatus("finance").level;
  const { income, step, cap, spare, needed } = interestForGold(engine.state.gold, financeLevel);
  const tooltipId = useId();
  return (
    <div
      className={`rift-interest-info ${compact ? "is-compact" : ""} ${open ? "is-open" : ""}`}
      onPointerEnter={event => { if (event.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setOpen(false); }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={tooltipId}
        onClick={() => setOpen(value => !value)}
        onBlur={() => setOpen(false)}
        onKeyDown={event => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
      ><span>利息</span><b>+{income}</b><i aria-hidden="true">i</i></button>
      <div id={tooltipId} role="tooltip">
        <strong>{financeLevel >= 2 ? "理财Ⅱ利息" : "利息规则"} · {needed === null ? "已封顶" : `再存 ${needed} 金多得 1 利息`}</strong>
        <span>每 {step} 金得 1 利息，存到 {cap * step} 金封顶（+{cap}）。</span>
        <small>保持当前利息可花 {spare} 金。</small>
      </div>
    </div>
  );
}
