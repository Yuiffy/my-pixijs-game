import { gallerySize } from './home-album';
import { countMemories } from './home-stories';
import type { Game, Role, Save } from './game';
import { names } from './entity';
import { headshot } from './models';
import { available, inSquare } from './dispatch';

const face = (r: Role) => `<img class="member" src="${headshot(r)}" alt="">`;
export function outingMenu(s: Save) {
  return `<div class="homeAgenda"><p>今天想和谁一起？</p><button id="openPrints" ${gallerySize() ? '' : 'disabled'}>宅家相簿\u3000${gallerySize() || 'P 拍照'}</button></div>
  <div class="products staff outingCards homeDates">${
    s.owned
      .map((r) => {
        const hidden = s.hiddenResidents.includes(r);
        const n = countMemories(s, r);
        return `<div class="homeDate">${face(r)}<b>${names[r]}</b>
     <span>${n ? `宅家回忆 ${n}` : ' '}</span>
     <button data-stay="${r}" ${hidden ? 'disabled' : ''}>${hidden ? '已隐藏' : '在家约会'}</button>
     <button data-date="${r}">${s.dates.includes(r) ? '♥ 广场再约' : '去广场 ↗'}</button></div>`;
      })
      .join('') || '还没有住客，出击带一位回来吧。'
  }</div>`;
}
export function phoneMenu(g: Game, msg: string) {
  const people = available(g);
  const free = g.save.mopeds - g.dispatch.used;
  return `<div class="workshop receiver"><small>人民广场\u3000/\u3000公用电话</small><h3>“喂，我有危险，能来帮我吗？”</h3>
 <p aria-live="polite" class="reply">${msg || (!people.length ? '大家都已响应。' : free ? '选一位伙伴，拨通她的电话。' : '电话接通了，想找谁？')}</p>
 <div class="fleet"><button id="resume" class="primary">挂断\u3000Esc</button>${g.save.van && !g.dispatch.all ? `<button data-call="all" ${people.length ? '' : 'disabled'}>全员集合\u3000${people.length} 人</button>` : ''}</div>
 <p>${g.save.mopeds ? `电摩可用 ${free} / ${g.save.mopeds}` : '伙伴通讯录'}\u3000\u3000已响应 ${g.called.length} 人</p>
 <div class="products staff outingCards">${people.map((r) => `<button data-call="${r}">${face(r)}<b>${names[r]}</b><p>${inSquare(g, r) ? '广场 · ' : ''}拨打电话\u3000↗</p></button>`).join('')}</div></div>`;
}
export function dawn(g: Game) {
  const f = g.finale;
  return `<div class="dawn"><small>柳州\u3000/\u3000人民广场\u3000\u3000\u3000终章 · 第 ${g.save.clears} 次通关</small>
 <h2>天亮了</h2><p>${f.joined.length ? `一起守住广场的，还有${f.joined.map((r) => names[r]).join('、')}。` : '天亮前，你一个人守住了广场。'}<br>三轮全胜\u3000·\u3000用时 ${Math.floor(f.elapsed / 60)} 分 ${Math.floor(f.elapsed % 60)} 秒\u3000·\u3000累计独行通关 ${g.save.soloClears} 次</p></div>`;
}
