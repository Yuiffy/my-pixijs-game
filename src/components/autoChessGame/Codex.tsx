"use client";

import { Image as AntImage } from "antd";
import Image from "next/image";
import {
  type CSSProperties, useEffect, useMemo, useRef, useState,
} from "react";
import styles from "./Codex.module.css";
import type { UnitTracking } from "./hud/useTrackedUnits";
import { RunHistory } from "./hud/RunHistory";
import { matchesUnit } from "./core/rosterPlanning";
import { resolveUnitPortrait, useCharacterStyle } from "./core/characterStyle";
import type { AugmentSelection, StarterSelection } from "./core/gameEngine";
import {
  ABILITY_CAST_TIMING_LABELS,
  AUGMENTS,
  AUGMENT_TIER_LABELS,
  ENERGY_PROFILES,
  describeAbilityStarGrowth,
  describeEnergyRecovery,
  PLAYER_LEVELS,
  PLAYER_LEVEL_CONFIG,
  SHOP_UNITS,
  type ShopUnitId,
  STARTERS,
  TRAIT_IDS,
  TRAITS,
  UNIT_DEFS,
  UnitId,
  bookLevelForPlayerLevel,
  tierOddsForLevel,
} from "./core/gameData";

type Tab = "overview" | "units" | "traits" | "talents" | "runTalents" | "odds" | "history" | "rules";
type TraitFamilyFilter = "all" | "阵营" | "职业" | "关系";

interface CodexProps {
  tracking: UnitTracking;
  allowChallenge: boolean;
  initialTab: "overview" | "history";
  open: boolean;
  augmentHistory: AugmentSelection[];
  starterHistory: StarterSelection[];
  onClose: () => void;
}

const tabNames: Record<Tab, string> = {
  overview: "概览",
  units: "棋子",
  traits: "羁绊",
  talents: "开局 / 天赋",
  runTalents: "本局天赋",
  history: "战绩",
  odds: "商店概率",
  rules: "玩法说明",
};

const COST_TIERS = [1, 2, 3, 4, 5] as const;

const tierColors: Record<(typeof COST_TIERS)[number], string> = {
  1: "#a9bbc8",
  2: "#68d391",
  3: "#63b3ed",
  4: "#b794f4",
  5: "#f6c85f",
};

interface UnitPortraitProps {
  id: UnitId;
  className?: string;
}

function UnitPortrait({ id, className }: UnitPortraitProps) {
  const definition = UNIT_DEFS[id];
  const characterStyle = useCharacterStyle();
  const portrait = resolveUnitPortrait(id, characterStyle);
  if (!portrait.portrait) return <span className={className} aria-hidden="true" />;
  return (
    <Image
      src={portrait.portrait}
      alt={definition.name}
      width={160}
      height={120}
      className={className}
      style={{
        objectFit: portrait.portraitStyle === "sprite" ? "contain" : "cover",
        objectPosition: portrait.portraitFocus === "top" ? "center 16%" : "center",
      }}
    />
  );
}

const cellStyle = {
  padding: "8px 6px",
  borderBottom: "1px solid rgba(125, 190, 225, 0.12)",
  textAlign: "center" as const,
};

export default function Codex({ open, initialTab, allowChallenge, tracking, augmentHistory, starterHistory, onClose }: CodexProps) {
  const [tab, setTab] = useState<Tab>("overview");
  const [tier, setTier] = useState<number | "all">("all");
  const [traitFamily, setTraitFamily] = useState<TraitFamilyFilter>("all");
  const [selectedUnit, setSelectedUnit] = useState<ShopUnitId>(SHOP_UNITS[0]);
  const [search, setSearch] = useState("");
  const [trackedOnly, setTrackedOnly] = useState(false);
  const [reading, setReading] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const listOffset = useRef(0);
  const characterStyle = useCharacterStyle();
  const unitDetailsRef = useRef<HTMLElement>(null);
  const units = useMemo(
    () => SHOP_UNITS
      .filter((id) => tier === "all" || UNIT_DEFS[id].tier === tier)
      .filter(id => (!trackedOnly || tracking.tracked.includes(id)) && matchesUnit(id, search))
      .sort((left, right) => UNIT_DEFS[left].cost - UNIT_DEFS[right].cost),
    [tier, trackedOnly, tracking.tracked, search],
  );
  const shown = units.includes(selectedUnit) ? selectedUnit : units[0];
  const unitsByTier = useMemo(() => COST_TIERS.map((cost) => ({
    cost,
    units: SHOP_UNITS.filter((id) => UNIT_DEFS[id].tier === cost),
  })), []);
  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setReading(false);
      setSearch("");
      setTrackedOnly(false);
      setTier("all");
    }
  }, [open, initialTab]);
  useEffect(() => {
    unitDetailsRef.current?.scrollTo({ top: 0 });
  }, [shown, tab]);
  useEffect(() => {
    mainRef.current?.scrollTo({ top: tab === "units" && !reading ? listOffset.current : 0 });
  }, [tab, reading]);
  if (!open) return null;

  const unit = UNIT_DEFS[shown ?? selectedUnit];
  const unitPortrait = resolveUnitPortrait(shown ?? selectedUnit, characterStyle);
  const showUnitDetails = (id: ShopUnitId) => {
    setSelectedUnit(id);
    if (tab !== "units") {
      setTier("all");
      setTrackedOnly(false);
      setSearch("");
    }
    listOffset.current = tab === "units" ? mainRef.current?.scrollTop ?? 0 : 0;
    setReading(true);
    setTab("units");
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="裂隙阵线图鉴"
      style={{
        position: "absolute",
        inset: "clamp(6px, 3vw, 38px)",
        zIndex: 75,
        display: "flex",
        flexDirection: "column",
        border: "1px solid rgba(123, 220, 255, 0.42)",
        borderRadius: 16,
        background: "rgba(5, 14, 23, 0.98)",
        color: "#dfefff",
        boxShadow: "0 24px 80px rgba(0,0,0,.65)",
        overflow: "hidden",
        fontFamily: '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "Noto Sans SC", sans-serif',
      }}
    >
      <header
        className={styles.navigation}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 16px",
          flexWrap: "wrap",
          background: "#0b1a27",
          borderBottom: "1px solid rgba(123, 220, 255, .18)",
        }}
      >
        <strong style={{ marginRight: 12, fontSize: 17 }}>战术图鉴</strong>
        {(Object.keys(tabNames) as Tab[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => { listOffset.current = 0; setReading(false); setTab(id); }}
            aria-pressed={tab === id}
            style={{
              padding: "7px 13px",
              border: `1px solid ${tab === id ? "#79d8ff" : "#294658"}`,
              borderRadius: 8,
              color: tab === id ? "#07131d" : "#a7bdcc",
              background: tab === id ? "#79d8ff" : "#132635",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            {tabNames[id]}
          </button>
        ))}
        <button
          type="button"
          onClick={onClose}
          style={{
            marginLeft: "auto",
            padding: "7px 14px",
            border: "1px solid #496579",
            borderRadius: 8,
            color: "#dcecff",
            background: "#1b3040",
            cursor: "pointer",
          }}
        >
          关闭 Esc
        </button>
      </header>
      <main ref={mainRef} className={styles.content} style={{ flex: 1, minHeight: 0, overflow: "auto", padding: 18 }}>
        {tab === "overview" && (
          <section className={styles.overview} aria-label="棋子费用概览">
            {unitsByTier.map(({ cost, units: tierUnits }) => (
              <div
                key={cost}
                className={styles.tierRow}
                style={{ "--tier-color": tierColors[cost] } as CSSProperties}
              >
                <div className={styles.tierLabel}>
                  <strong>{cost}</strong>
                  <span>费</span>
                  <small>{tierUnits.length} 名</small>
                </div>
                <div className={styles.tierUnits}>
                  {tierUnits.map((id) => {
                    const definition = UNIT_DEFS[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        className={styles.overviewUnit}
                        onClick={() => showUnitDetails(id)}
                        aria-label={`查看${definition.name}详情`}
                      >
                        <UnitPortrait id={id} className={styles.overviewPortrait} />
                        <span>{definition.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}
        {tab === "units" && (
          <div className={styles.unitWorkspace} data-reading={reading && !!shown}>
            <section className={styles.unitRoster}>
              <div className={styles.search}>
                <input type="search" aria-label="搜索图鉴棋子" placeholder="角色名、羁绊或技能" value={search} onChange={event => setSearch(event.target.value)} />
                <button type="button" aria-pressed={trackedOnly} onClick={() => setTrackedOnly(!trackedOnly)}>★ 追牌 {tracking.tracked.length}</button>
              </div>
              <div className={styles.unitFilters} style={{ display: "flex", gap: 7, marginBottom: 12 }}>
                {(["all", 1, 2, 3, 4, 5] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTier(value)}
                    aria-pressed={tier === value}
                    style={{
                      padding: "6px 11px",
                      border: "1px solid #345269",
                      borderRadius: 12,
                      color: tier === value ? "#07131d" : "#9fb7c8",
                      background: tier === value ? "#79d8ff" : "#102231",
                      cursor: "pointer",
                    }}
                  >
                    {value === "all" ? `全部 ${SHOP_UNITS.length}` : `${value} 费`}
                  </button>
                ))}
              </div>
              {!shown && <p role="status">没有匹配的棋子。<button type="button" className={styles.reset} onClick={() => { setTier("all"); setSearch(""); setTrackedOnly(false); }}>重置筛选</button></p>}
              <div data-codex-unit-list className={styles.unitList} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 8 }}>
                {units.map((id) => {
                  const definition = UNIT_DEFS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => showUnitDetails(id)}
                      aria-pressed={shown === id}
                      className={styles.unitListButton}
                      style={{
                        minHeight: 76,
                        padding: 8,
                        textAlign: "left",
                        border: `1px solid ${shown === id ? definition.accent : "#294658"}`,
                        borderRadius: 10,
                        color: "#dfefff",
                        background: shown === id ? `${definition.accent}22` : "#0d1d2a",
                        cursor: "pointer",
                      }}
                    >
                      <UnitPortrait id={id} className={styles.unitListPortrait} />
                      <div className={styles.unitListCopy}>
                        <strong style={{ color: definition.accent }}>{definition.name}{tracking.tracked.includes(id) && <span className={styles.star}> ★</span>}</strong>
                        <div style={{ marginTop: 5, fontSize: 11, color: "#7f9aae" }}>
                          {definition.tier} 费 · {definition.traits.map((traitId) => TRAITS[traitId].name).join(" / ")}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
            <aside hidden={!shown} data-codex-unit-details ref={unitDetailsRef} className={styles.unitDetails} style={{ padding: 18, border: `1px solid ${unit.accent}`, borderRadius: 14, background: "#091824" }}>
              <div className={styles.detailActions}>
                <button type="button" className={styles.back} onClick={() => setReading(false)}>← 棋子列表</button>
                <button type="button" aria-pressed={tracking.tracked.includes(shown)} onClick={() => tracking.toggle(shown)}>
                  {tracking.tracked.includes(shown) ? "★ 已追牌" : "☆ 追牌"}
                </button>
                {tracking.temporary && <small>仅本页有效</small>}
              </div>
              {unitPortrait.portrait && (
                <span className={styles.detailPortraitPreview}>
                  <AntImage
                    src={unitPortrait.portrait}
                    alt={unit.name}
                    width={unitPortrait.portraitStyle === "sprite" ? 112 : 120}
                    height={unitPortrait.portraitStyle === "sprite" ? 112 : 86}
                    preview={{ rootClassName: styles.detailImagePreviewRoot }}
                    style={unitPortrait.portraitStyle === "sprite"
                      ? {
                        width: 112,
                        height: 112,
                        objectFit: "contain",
                      }
                      : {
                        width: 120,
                        height: 86,
                        objectFit: "cover",
                        objectPosition: unitPortrait.portraitFocus === "top" ? "center 16%" : "center",
                      }}
                  />
                </span>
              )}
              <div style={{ color: unit.accent, fontSize: 12 }}>{unit.tier} 费</div>
              <h2 style={{ margin: "6px 0 12px", fontSize: 25 }}>{unit.name}</h2>
              <p className={styles.subtitle}>{unit.title}</p>
              <div style={{ color: "#99b1c1", lineHeight: 1.8 }}>
                生命 {unit.hp} · 攻击 {unit.attack} · 护甲 {unit.armor}<br />
                {unit.attackType === "ranged" ? "远程" : "近战"} · 射程 {unit.range} · 攻击间隔 {unit.attackInterval.toFixed(2)} 秒 · 移速 {unit.moveSpeed}<br />
                技能距离 {unit.abilityRange > 0 ? unit.abilityRange : "自身"}<br />
                <span style={{ color: ENERGY_PROFILES[unit.energyProfile.id].color }}>
                  能量 · {unit.energyProfile.name}：{describeEnergyRecovery(unit.energyProfile)}
                </span>
              </div>
              <p style={{ color: "#708a9d", margin: "8px 0 12px", fontSize: 12 }}>以上为基础属性；羁绊、开局和局中天赋会在战斗中进一步修改数值。</p>
              <h3 style={{ color: unit.accent, marginBottom: 6 }}>{unit.abilityName}</h3>
              <div style={{ color: "#8eb0c4", fontSize: 12, marginBottom: 6 }}>
                {ABILITY_CAST_TIMING_LABELS[unit.abilityCastTiming]}
              </div>
              <p style={{ color: "#b6c8d4", lineHeight: 1.7 }}>{unit.abilityDescription}</p>
              {describeAbilityStarGrowth(unit) && (
                <p style={{ color: "#8eb0c4", lineHeight: 1.7, fontSize: 12 }}>
                  星级成长：{describeAbilityStarGrowth(unit)}
                </p>
              )}
              {unit.passiveName && unit.passiveDescription && (
                <>
                  <h3 style={{ color: "#c3a7ff", marginBottom: 6 }}>被动 · {unit.passiveName}</h3>
                  <p style={{ color: "#b6c8d4", lineHeight: 1.7 }}>{unit.passiveDescription}</p>
                </>
              )}
              <h3 style={{ marginBottom: 6 }}>所属羁绊</h3>
              {unit.traits.map((id) => (
                <div key={id} style={{ marginBottom: 8, color: TRAITS[id].color }}>
                  <strong>{TRAITS[id].name}</strong> · {TRAITS[id].description}
                </div>
              ))}
              <p style={{ clear: "both", paddingTop: 12, fontSize: 12, color: "#708a9d" }}>
                3 个同名同星棋子自动合成；二星属性约为一星 1.68 倍，三星约为 2.82 倍。
              </p>
            </aside>
          </div>
        )}
        {tab === "traits" && (
          <section>
            <div style={{ display: "flex", gap: 7, marginBottom: 12, flexWrap: "wrap" }}>
              {(["all", "阵营", "职业", "关系"] as const).map((family) => (
                <button key={family} type="button" onClick={() => setTraitFamily(family)} style={{ padding: "6px 11px", border: "1px solid #345269", borderRadius: 12, color: traitFamily === family ? "#07131d" : "#9fb7c8", background: traitFamily === family ? "#79d8ff" : "#102231", cursor: "pointer" }}>
                  {family === "all" ? "全部" : family}
                </button>
              ))}
            </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 310px), 1fr))", gap: 12 }}>
            {TRAIT_IDS.filter((id) => traitFamily === "all" || TRAITS[id].family === traitFamily).map((id) => {
              const trait = TRAITS[id];
              return (
                <article key={id} style={{ padding: 16, border: `1px solid ${trait.color}88`, borderRadius: 12, background: `${trait.color}0d` }}>
                  <div style={{ color: trait.color, fontSize: 19, fontWeight: 800 }}>{trait.name} <small>· {trait.family}</small></div>
                  <p style={{ color: "#a8bdca" }}>{trait.description}</p>
                  {trait.thresholds.map((threshold, index) => (
                    <div key={threshold} style={{ marginTop: 7 }}>
                      <strong style={{ color: trait.color }}>{threshold} 名</strong>：{trait.bonuses[index]}
                    </div>
                  ))}
                  <div style={{ marginTop: 12, fontSize: 12, color: "#718b9c" }}>
                    相关棋子：{SHOP_UNITS.filter(unitId => UNIT_DEFS[unitId].traits.includes(id)).map(unitId => (
                      <button key={unitId} type="button" className={styles.member} onClick={() => showUnitDetails(unitId)}>{UNIT_DEFS[unitId].name}</button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
          </section>
        )}
        {tab === "talents" && (
          <section style={{ display: "grid", gap: 20 }}>
            <div>
              <h2 style={{ margin: "0 0 8px" }}>开局选择</h2>
              <p style={{ color: "#8da7b8" }}>开局协议决定初始棋子和整局的专属加成；每局会按战术种子从完整卡池随机提供 3 个不重复选项。</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                {STARTERS.map((starter) => (
                  <article key={starter.id} style={{ padding: 14, border: `1px solid ${starter.color}88`, borderRadius: 12, background: `${starter.color}0d` }}>
                    <strong style={{ color: starter.color }}>{starter.icon} {starter.name}</strong>
                    <div style={{ marginTop: 6, color: "#e4f2fb", fontWeight: 700 }}>{starter.subtitle}</div>
                    <p style={{ marginBottom: 0, color: "#a8bdca", lineHeight: 1.6 }}>{starter.description}</p>
                  </article>
                ))}
              </div>
            </div>
            {(["minor", "major"] as const).map((augmentTier) => (
              <div key={augmentTier}>
                <h2 style={{ margin: "0 0 8px" }}>{AUGMENT_TIER_LABELS[augmentTier]}</h2>
                <p style={{ color: "#8da7b8" }}>
                  {augmentTier === "minor"
                    ? "第 2 战后出现，提供早期定向强化。"
                    : "第 5 战后出现，每项都按足以改变后期打法的强度设计。"}
                  {" "}同档天赋拿完前不会重复。
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  {AUGMENTS.filter((augment) => augment.tier === augmentTier).map((augment) => (
                    <article key={augment.id} style={{ padding: 14, border: `1px solid ${augment.color}88`, borderRadius: 12, background: `${augment.color}0d` }}>
                      <strong style={{ color: augment.color }}>{augment.icon} {augment.name}</strong>
                      <div style={{ marginTop: 6, color: augment.color, fontSize: 12, fontWeight: 800 }}>{augment.kicker}</div>
                      <p style={{ marginBottom: 0, color: "#a8bdca", lineHeight: 1.6 }}>{augment.description}</p>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}
        {tab === "history" && <RunHistory tracking={tracking} allowChallenge={allowChallenge} />}
        {tab === "runTalents" && (
          <section>
            <h2 style={{ margin: "0 0 8px" }}>本局选择记录</h2>
            <p style={{ color: "#8da7b8" }}>开局选择与后续天赋会按获得顺序记录在这里。</p>
            {starterHistory.map(({ id }) => {
              const starter = STARTERS.find((item) => item.id === id);
              if (!starter) return null;
              return (
                <article key={`starter-${id}`} style={{ marginBottom: 12, padding: 14, border: `1px solid ${starter.color}88`, borderRadius: 12, background: `${starter.color}0d` }}>
                  <div style={{ color: "#8da7b8", fontSize: 12, fontWeight: 700 }}>开局选择</div>
                  <strong style={{ display: "block", marginTop: 6, color: starter.color, fontSize: 18 }}>{starter.icon} {starter.name}</strong>
                  <p style={{ marginBottom: 0, color: "#a8bdca", lineHeight: 1.6 }}>{starter.description}</p>
                </article>
              );
            })}
            {starterHistory.length === 0 && augmentHistory.length === 0 && (
              <div style={{ padding: 20, border: "1px dashed #345269", borderRadius: 12, color: "#8da7b8", background: "#0d1d2a" }}>
                本局尚未开始；选择开局后，后续天赋也会记录在这里。
              </div>
            )}
            {augmentHistory.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 12 }}>
                {augmentHistory.map(({ round, id }) => {
                  const augment = AUGMENTS.find((item) => item.id === id);
                  if (!augment) return null;
                  return (
                    <article key={`${round}-${id}`} style={{ padding: 14, border: `1px solid ${augment.color}88`, borderRadius: 12, background: `${augment.color}0d` }}>
                      <div style={{ color: "#8da7b8", fontSize: 12, fontWeight: 700 }}>第 {round} 战 · {AUGMENT_TIER_LABELS[augment.tier]}</div>
                      <strong style={{ display: "block", marginTop: 6, color: augment.color, fontSize: 18 }}>{augment.icon} {augment.name}</strong>
                      <div style={{ marginTop: 6, color: augment.color, fontSize: 12, fontWeight: 800 }}>{augment.kicker}</div>
                      <p style={{ marginBottom: 0, color: "#a8bdca", lineHeight: 1.6 }}>{augment.description}</p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
        {tab === "odds" && (
          <section>
            <h2>各等级商店抽取概率</h2>
            <p style={{ color: "#8da7b8" }}>每个商店格独立按下表抽取。高本会提高高费棋出现率，但满级仍保留低费棋，方便继续追阵容核心。升本需要一次付清当前剩余费用，每完成一回合费用自动减少 1 金币，最低可减至 0；零费后继续获得的减费会结转到后续本级。</p>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#0a1a26", border: "1px solid #294658" }}>
              <thead><tr><th style={cellStyle}>等级</th><th style={cellStyle}>人口</th><th style={cellStyle}>升本费</th>{[1, 2, 3, 4, 5].map((value) => <th key={value} style={cellStyle}>{value} 费</th>)}</tr></thead>
              <tbody>{PLAYER_LEVELS.map((level) => <tr key={level}><td style={cellStyle}>{bookLevelForPlayerLevel(level)} 本</td><td style={cellStyle}>{PLAYER_LEVEL_CONFIG[level].boardCap}</td><td style={cellStyle}>{PLAYER_LEVEL_CONFIG[level].upgradeCost ?? "满级"}</td>{tierOddsForLevel(level).map((chance, index) => <td key={index} style={{ ...cellStyle, color: chance ? "#dcefff" : "#526775" }}>{chance}%</td>)}</tr>)}</tbody>
            </table>
            <h3 style={{ marginTop: 22 }}>数值节奏</h3>
            <ul style={{ color: "#a8bdca", lineHeight: 2 }}>
              <li>3→4 本初始 5 金；8→9 本初始 36 金；9→10 本初始 46 金。</li>
              <li>自然等待会降低升本负担；未及时升本不会损失减费，溢出部分会继续抵扣下一本。</li>
              <li>刷新花费 1 金；锁定后下回合保留货架，主动刷新会自动解锁。</li>
              <li>达到 10 本后，升本入口会变成升星工坊；花 40 金解锁后可直升一星或二星棋子。</li>
            </ul>
          </section>
        )}
        {tab === "rules" && (
          <section style={{ maxWidth: 820, lineHeight: 1.9 }}>
            <h2>远征与无限裂隙</h2>
            <p>守住前 16 战即完成远征；第 4、8、12 战是精英关，第 16 战是终局首领，备战阶段会提前显示醒目的预警。普通关会保留储蓄空间，精英与首领才是集中投入战力的检查点。第 17—31 战为普通无限，敌军按 5 利息、连胜和上一战阵容结算金全部复投；第 22 战起敌军会逐步突破 10 人上限。第 32 战起进入地狱无限，改按 20 利息、理财固定收入、连胜与结算金全部复投，敌方人数此后不设硬上限。无限首领会轮换时停、续航和高费压制编队；敌军会组成并激活羁绊，预算优先转化为人口和升星，剩余预算才转化为额外属性。</p>
            <h2>操作</h2>
            <p>点商店卡片购买。点选棋子再点目标格，或直接拖动换位。右键可快速回收棋子。在图鉴或羁绊里点 ☆ 追牌，商店刷到时会标亮。追牌不会改变抽取概率。</p>
            <div className={styles.keyGuide}>
              <div><strong>开局与结算</strong><span><kbd>1–3</kbd>选协议或天赋</span><span><kbd>Enter</kbd>续局或确认结算</span><span><kbd>R</kbd>本场回放</span></div>
              <div><strong>商店</strong><span><kbd>1–5</kbd>购买对应格</span><span><kbd>R</kbd>刷新</span><span><kbd>L</kbd>锁定或解锁</span></div>
              <div><strong>布阵</strong><span><kbd>A</kbd>自动布阵</span><span><kbd>U</kbd>升本或升星</span><span><kbd>Del</kbd>回收选中棋子</span><span><kbd>Z</kbd>撤销换位或回收</span></div>
              <div><strong>开战</strong><span><kbd>E</kbd>查看敌阵</span><span><kbd>Space</kbd>开战</span></div>
              <div><strong>战斗</strong><span><kbd>P</kbd>暂停或继续</span><span><kbd>B</kbd>切换 1 / 2 / 3 倍速</span><span><kbd>D</kbd>统计</span><span><kbd>S</kbd>快速结算</span></div>
              <div><strong>通用</strong><span><kbd>C</kbd>图鉴</span><span><kbd>V</kbd>更新记录</span><span><kbd>F</kbd>全屏</span><span><kbd>Esc</kbd>关闭或取消选中</span></div>
            </div>
            <p>焦点在按钮上时，空格和回车会按下该按钮。第 16 战获胜后，回车会结算远征。想挑战无限模式，请点「继续无限」。</p>
            <h2>能量</h2>
            <p>棋子能量满后按技能类别触发：自保需受击才放；支援护盾满能量即放；支援治疗要等友军生命降到约 70% 才放；突进与远程进攻满能量即放；近距进攻需进入普攻距离。每张棋子卡和悬浮详情都会写明初始能量、回能来源与技能释放类别：自动回能按秒累积；攻击回能在普攻命中后获得；受击回能在被普攻命中后获得。能量数值会受到羁绊、开局与天赋影响。</p>
            <h2>经济</h2>
            <p>没有固定工资：每场战斗按敌方完整阵容结算，1/2/3 星敌人分别提供 1/2/3 金，无论胜负都会全额发放；实际击败数只计入战斗统计。每 5 金提供 1 利息，最多计算 20 金，即最高 4 利息；理财Ⅱ改为每 4 金提供 1 利息，最多 20 利息，需要存到 80 金。连胜和理财还能提供额外收入。升本是“支付当前剩余费用直接升级”；每回合的自然减费最低可将费用降至 0，溢出减费会结转到后续本级。最高 10 本可上阵 10 人。满本后可花 40 金解锁升星工坊；一星直升费用为 4 ×（棋子费用 + 1），二星直升费用为 12 ×（棋子费用 + 1），三星不可继续直升。</p>
          </section>
        )}
      </main>
    </div>
  );
}
