import { type Game, type Mode } from './game';
import { wildlife } from './wildlife';
import { encounters } from './wild-stages';
import { angle } from './world';
import { opening, startCounter } from './counter';
import { headshot } from './models';

// Separate, disposable local build only. All animation, AI, attack data
// and the city scene come from the campaign bundle.
export function trial(g: Game, menu: (mode: Mode) => void, ready: () => boolean) {
  const panel = document.createElement('main');
  panel.id = 'challenges';
  panel.hidden = true;
  document.body.appendChild(panel);
  const hint = document.createElement('div');
  hint.id = 'trialHint';
  hint.hidden = true;
  hint.textContent = 'T 重试\u3000/\u3000Esc 换场';
  document.body.appendChild(hint);
  const style = document.createElement('style');
  style.textContent = `
  #challenges{box-sizing:border-box;position:fixed;inset:0;overflow:auto;z-index:500;padding:4vh 7vw;display:flex;align-items:center;color:#eff7fb;background:linear-gradient(100deg,#061622f7 12%,#102535eb 55%,#04132083)}
  #challenges section{width:min(100%,1060px);max-width:none;margin:auto}
  #challenges small,#challenges strong{color:#ffd674;letter-spacing:.21em;font-size:clamp(12px,1vw,16px)}
  #challenges h1{color:#fff;font:900 clamp(34px,4.2vw,68px)/1.14 "Microsoft YaHei",sans-serif;margin:2vh 0;letter-spacing:.02em}
  #challenges em{font-size:1em;color:#ffd15c;font-style:normal}
  #challenges p{margin:9px 0 3vh;line-height:1.7;font-size:clamp(13px,1.2vw,17px);color:#bfced7}
  #challenges .wildCards{display:grid;gap:clamp(8px,1vw,17px);grid-template-columns:repeat(4,1fr);margin:2vh 0 3vh}
  #challenges button{box-sizing:border-box;letter-spacing:0;position:relative;display:block;border-radius:2px;padding:18px 13px;text-align:left;font:600 clamp(12px,1vw,15px)/1.4 "Microsoft YaHei",sans-serif;color:#fff;background:#142f42dd;border:1px solid #577082;border-top:3px solid var(--tint);transition:background .15s,transform .14s}
  #challenges button:is(:hover,:focus-visible){background:#25516a;transform:translateY(-4px);outline:2px solid var(--tint)}
  #challenges button img{width:100%;height:clamp(70px,16.5vh,205px);display:block;object-fit:contain;object-position:center 35%;margin:10px 0 17px;filter:drop-shadow(0 6px 18px #05091586)}
  #challenges button b{white-space:nowrap;display:block;color:var(--tint);font-size:clamp(13px,1.44vw,20px);margin-bottom:7px}
  #challenges button span{font-weight:500;display:block;color:#c6d6e9;min-height:2.45em}
  #challenges button i{float:right;font-style:normal;color:var(--tint)}
  #challenges #backFight{background:#ffd162;color:#102232;--tint:#fff3ab;display:inline-block;padding:11px 24px;margin-bottom:1em}
  #trialHint{position:fixed;bottom:2vh;left:50%;transform:translateX(-50%);font-size:13px;letter-spacing:.05em;background:#0d1e2ab3;color:#ffeec2;padding:4px 12px;pointer-events:none}
  .trials #overlay:not([hidden]),.trials #mission,.trials #quarry,.trials #backup,.trials #guide,.trials #stampHint,.trials #feed{display:none !important}
  @media(max-width:800px){#challenges{padding:3vh 5vw}#challenges .wildCards{grid-template-columns:1fr 1fr}#challenges button img{height:13vh}}
  `;
  document.head.appendChild(style);
  let selected = -1;
  let mode: Mode | undefined;
  let enemy = -1;
  const begin = (i: number) => {
    const { role, tip, start, pitch } = encounters[i];
    selected = i;
    g.save.runs = 0;
    g.start(42);
    const a = g.actors.find((n) => n.wild === role)!;
    enemy = a.id;
    for (const b of g.actors) if (b.id !== 0 && b !== a) b.act = 'out';
    g.weather = 0;
    g.loot = [];
    g.doors = [];
    g.open = true;
    g.mob.rides = [];
    g.parcel.reserve = [];
    g.player.bag = 0;
    Object.assign(g.player, start);
    g.player.yaw = angle(g.player, a);
    g.yaw = g.player.yaw;
    g.pitch = pitch;
    a.yaw = angle(a, g.player);
    a.cooldown = 1.25;
    g.say(tip, 2.7);
    menu('raid');
    renderPanel();
  };
  g.prompt = () => (g.mode === 'raid' && opening(g) ? '破势追击' : '');
  g.interact = () => {
    const opponent = opening(g);
    if (opponent) startCounter(g, opponent);
  };
  const tick = g.tick.bind(g);
  g.tick = (dt: number) => {
    if (g.mode !== 'raid') return;
    tick(dt);
    if (g.mode === 'raid' && g.actors[enemy]?.act === 'out') g.finish(true, '演练成功');
  };
  const cards = encounters
    .map(({ role, place, tip }, i) => {
      const data = wildlife[role];
      return `<button data-fight="${i}" style="--tint:${data.color}"><i>↗</i>0${i + 1}\u3000${place}<img src="${headshot(role)}" alt=""><b>${data.name}</b><span>${tip}</span></button>`;
    })
    .join('');
  function renderPanel() {
    if (!ready() || mode === g.mode) return;
    mode = g.mode;
    document.body.classList.add('trials');
    panel.hidden = mode === 'raid';
    hint.hidden = !panel.hidden;
    if (panel.hidden) return;
    const pause = mode === 'pause';
    const won = mode === 'result' && g.won;
    const heading =
      mode === 'title' ? '街区<em>异兽</em>' : pause ? '稍息片刻' : won ? '演练<em>胜利</em>' : '再试一次';
    const sub =
      mode === 'title'
        ? '选一处街区，直接开战。'
        : selected >= 0
          ? `${encounters[selected].place}\u3000/\u3000${g.time.toFixed(1)} 秒\u3000/\u3000受击 ${g.rawHits} 次`
          : '';
    panel.innerHTML = `<section><small>猛攻我推\u3000/\u3000五星街\u3000\u3000实战演练</small><h1>${heading}</h1><p>${sub}\u3000全程使用临时存档，不会覆盖正式进度。</p>
    ${selected >= 0 ? `<button id="backFight">${pause ? '继续对战\u3000→' : '再来一局\u3000↗'}</button>` : ''}
    <div class="wildCards">${cards}</div>
    <p>WASD 移动\u3000Shift 跑\u3000Q 锁定\u3000左键 连击\u3000右键 重击\u3000F 弹反\u3000E 追击\u3000C 战技\u3000空格 跳跃\u3000Z 翻滚\u3000R 治疗</p></section>`;
  }
  panel.onclick = (e) => {
    const button = (e.target as Element).closest('button');
    if (!button) return;
    if (button.id === 'backFight' && g.mode === 'pause') {
      menu('raid');
      renderPanel();
    } else begin(Number(button.dataset.fight ?? selected));
  };
  window.addEventListener(
    'keydown',
    (e) => {
      if (!ready()) return;
      const retry = e.code === 'KeyT' && selected >= 0;
      const leave = e.code === 'Escape' && (g.mode === 'raid' || g.mode === 'pause');
      if (
        !retry &&
        !leave &&
        g.mode === 'raid' &&
        !['KeyM', 'KeyB', 'KeyH', 'KeyN', 'Tab', 'KeyV', 'KeyP'].includes(e.code)
      ) return;
      if (!retry && !leave && g.mode !== 'raid' && ['Tab', 'Space', 'Enter'].includes(e.code)) {
        e.stopImmediatePropagation();
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      if (retry) begin(selected);
      else if (leave) {
        menu(g.mode === 'raid' ? 'pause' : 'raid');
        renderPanel();
      }
    },
    true,
  );
  new MutationObserver(renderPanel).observe(document.getElementById('overlay')!, { attributes: true, childList: true });
  renderPanel();
}
