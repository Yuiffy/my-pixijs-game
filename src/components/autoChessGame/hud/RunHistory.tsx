import { useEffect, useState } from "react";
import { AUGMENTS, STARTERS, UNIT_DEFS } from "../core/gameData";
import { HISTORY_KEY, HISTORY_LIMIT, readHistory } from "../core/runHistory";
import { UnitPortrait } from "./shared";
import type { UnitTracking } from "./useTrackedUnits";
import styles from "./RunHistory.module.css";

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function RunHistory({ tracking, allowChallenge }: { tracking: UnitTracking; allowChallenge: boolean }) {
  const [records, setRecords] = useState(readHistory);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === HISTORY_KEY || event.key === null) setRecords(readHistory());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <section className={styles.history} aria-label="远征战绩">
      <header>
        <h2>远征战绩</h2>
        <span>当前浏览器 · 最近 {HISTORY_LIMIT} 局单人远征</span>
      </header>
      {!records.length && <p>完成一局远征后，可以在这里回看站位、天赋和积分。</p>}
      {records.map((entry, index) => {
        const ids = Array.from(new Set(entry.board.flatMap(slot => (slot ? [slot.id] : []))));
        const missing = ids.filter(id => !tracking.tracked.includes(id));
        const starter = STARTERS.find(item => item.id === entry.starter);
        return (
          <details key={`${entry.time}-${entry.seed}`} open={index === 0}>
            <summary>
              <span className={entry.cleared ? styles.clear : styles.loss}>{entry.cleared ? "主线通关" : "战线失守"}</span>
              <strong>第 {entry.round} 战</strong>
              <time dateTime={new Date(entry.time).toISOString()}>{dateFormat.format(entry.time)}</time>
              <b>{entry.score.toLocaleString()} 分</b>
            </summary>
            <div className={styles.content}>
              <div className={styles.board} aria-label="最终站位">
                {entry.board.map((unit, slot) => (
                  <div key={slot}>
                    {unit && (
                    <>
                      <UnitPortrait unitId={unit.id} size={40} />
                      <small>{UNIT_DEFS[unit.id].name}</small>
                      <strong>{"★".repeat(unit.star)}</strong>
                    </>
                    )}
                  </div>
                ))}
              </div>
              <div className={styles.build}>
                <strong>{starter?.name} · {entry.victories} 胜 {entry.round - entry.victories} 负</strong>
                <div className={styles.augments}>
                  {entry.augments.map((id, i) => {
                    const augment = AUGMENTS.find(item => item.id === id);
                    return <span key={i} title={augment?.description}>{augment?.name}</span>;
                  })}
                </div>
                <small>种子 {entry.seed} · v{entry.version}</small>
                <div className={styles.actions}>
                  {ids.length > 0 && (
                    <button type="button" disabled={!missing.length} onClick={() => tracking.add(missing)}>
                      {missing.length ? `加入追牌 · ${missing.length} 人` : "已全部追牌"}
                    </button>
                  )}
                  {allowChallenge && entry.seed === entry.enemySeed && <a href={`?seed=${entry.seed}`}>同种子挑战 ↗</a>}
                </div>
                {tracking.temporary && <small>追牌仅本页有效</small>}
              </div>
            </div>
          </details>
        );
      })}
    </section>
  );
}
