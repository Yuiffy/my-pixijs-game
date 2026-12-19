import { useEffect, useRef, useState } from "react";
import { CaretRightOutlined, PauseOutlined, ReloadOutlined, StepBackwardOutlined, StepForwardOutlined } from "@ant-design/icons";
import type { BattleReplay } from "../phaser/BattleReplay";
import { BattleInspector } from "./BattleInspector";
import styles from "./ReplayControls.module.css";

interface Props {
  replay: BattleReplay;
  onClose: () => void;
}

export default function ReplayControls({ replay, onClose }: Props) {
  const [, render] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const seekTimer = useRef<ReturnType<typeof setTimeout>>();
  const playRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    replay.onChange = () => render(v => v + 1);
    replay.bridge.onEvent = () => {
      if (replay.bridge.inspectedFighterId && replay.playing) replay.toggle();
      else render(v => v + 1);
    };
    playRef.current?.focus({ preventScroll: true });
    return () => {
      replay.onChange = null;
      replay.bridge.onEvent = null;
      clearTimeout(seekTimer.current);
    };
  }, [replay]);

  const seek = (seconds: number) => {
    clearTimeout(seekTimer.current);
    replay.seek(seconds);
    setPreview(null);
  };
  const scrub = (seconds: number) => {
    if (replay.playing) replay.toggle();
    setPreview(seconds);
    clearTimeout(seekTimer.current);
    // Reverse seeks rebuild combat from frame zero. Avoid doing that for every
    // pixel crossed during a drag. Releasing the thumb always commits immediately.
    seekTimer.current = setTimeout(() => seek(seconds), 120);
  };
  const time = preview ?? replay.time;
  const latest = replay.defeats.filter(event => event.time <= time).at(-1);
  const previous = replay.defeats.filter(event => event.time < time - 0.05).at(-1);
  const next = replay.defeats.find(event => event.time > time + 0.001);
  const action = replay.ended ? "重新播放" : replay.playing ? "暂停回放" : "继续回放";
  const summary = replay.summary();

  return (
    <section className={`rift-dom-layer ${styles.replay}`} aria-label="战斗回放">
      <div className={styles.panel}>
        <div className={styles.heading}>
          <strong>第 {replay.bridge.engine.state.round} 战 · 回放</strong>
          <small className={latest ? styles.count : undefined}>我方 {summary.playerAlive} 人 · 敌方 {summary.enemyAlive} 人</small>
          {latest && <small className={styles.latest} data-side={latest.side}>{latest.time.toFixed(1)}s · {latest.name}倒下</small>}
        </div>
        <div className={styles.transport}>
          <button type="button" ref={playRef} className={styles.play} aria-label={action} title={action} onClick={() => replay.toggle()}>
            {replay.ended ? <ReloadOutlined /> : replay.playing ? <PauseOutlined /> : <CaretRightOutlined />}
          </button>
          <button type="button" aria-label={`回放速度 ${replay.speed} 倍`} title="回放速度 0.5× / 1× / 2×" onClick={() => replay.cycleSpeed()}>{replay.speed}×</button>
          <div className={styles.track}>
            <div className={styles.readout}>
              {latest ? (
                <span data-side={latest.side}>{latest.time.toFixed(1)}s · {latest.side === "player" ? "我方" : "敌方"}{latest.name}倒下</span>
              ) : <span>蓝点为我方倒下，红点为敌方倒下</span>}
              <output>{time.toFixed(1)} / {replay.duration.toFixed(1)}s</output>
            </div>
            <div className={styles.slider}>
              <input
                type="range"
                step="any"
                min={0}
                max={replay.duration}
                value={time}
                aria-label="回放进度"
                aria-valuetext={`${time.toFixed(1)} 秒，共 ${replay.duration.toFixed(1)} 秒`}
                onChange={event => scrub(event.currentTarget.valueAsNumber)}
                onPointerUp={event => seek(event.currentTarget.valueAsNumber)}
                onKeyDown={event => {
                  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault();
                    seek(time + (event.key === "ArrowLeft" ? -1 : 1));
                  }
                }}
              />
              <div className={styles.markers} aria-hidden="true">
                {replay.defeats.map((event, i) => <i key={i} data-side={event.side} style={{ left: `${(event.time / replay.duration) * 100}%` }} />)}
              </div>
            </div>
          </div>
          <button type="button" aria-label="上一个击破时刻" title="上一个击破时刻" disabled={!previous && time === 0} onClick={() => seek(previous?.time ?? 0)}><StepBackwardOutlined /></button>
          <button type="button" aria-label="下一个击破时刻" title="下一个击破时刻" disabled={!next && replay.ended} onClick={() => seek(next?.time ?? replay.duration)}><StepForwardOutlined /></button>
        </div>
        <button type="button" className={styles.exit} onClick={onClose} title="返回结算 (Esc)">返回结算</button>
      </div>
      {replay.bridge.inspectedFighterId && (
        <BattleInspector
          engine={replay.bridge.engine}
          fid={replay.bridge.inspectedFighterId}
          onSelect={id => replay.bridge.inspectFighter(id)}
        />
      )}
    </section>
  );
}
