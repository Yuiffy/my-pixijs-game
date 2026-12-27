import { woodcut, subjects, editions } from './woodcuts';
import { keepEdition, hasEdition, albumFull } from './home-album';

const names = ['上底色', '套朱色', '压墨线'];
const style = `<style>
#overlay.center:has(.linocut){background:radial-gradient(ellipse,#401f1559,#130d0de6)}
#overlay.center section:has(.linocut){max-width:none}
.linocut{width:min(100vh,87vw,958px);padding:2vh 2.5vh;background:#192c2aef;box-shadow:0 15px 94px #0c050ad9;border:1px solid #c8975b63;border-top:3px solid #ecc682}
.linocut header,.linocut nav,.linocut footer{display:flex;align-items:center;gap:1vh}
.linocut header{justify-content:space-between}
.linocut header b{font:700 clamp(19px,3.3vh,35px) KaiTi,serif;letter-spacing:.14em;color:#ffeec6}
.linocut header span{color:#d4c199;letter-spacing:.07em;font-size:clamp(11px,1.6vh,16px)}
.linocut button{color:#fff4d9;border-color:#47605b;margin:0;padding:.9vh 1.8vh;font-size:clamp(12px,1.9vh,19px)}
.linocut nav{margin:1.6vh 0}
.linocut nav button{flex:1;display:flex;justify-content:space-between;align-items:baseline}
.linocut nav span{color:#c4bca5;font-size:.85em}
.linocut nav button[aria-pressed=true]{border-color:#f8d38c;background:#8650288c}
.linocut nav button[aria-pressed=true] span{color:#ffe8b8}
.linocut figure{position:relative;background:repeating-linear-gradient(0deg,#54301f 0,#492a1b 3px,#55301e 4px,#603721 6px);margin:0;padding:1.25vh 2.6vh}
.linocut canvas{display:block;width:100%;height:auto;box-shadow:0 2px 8px #180800bf}
.linocut footer{justify-content:flex-end;margin-top:1.75vh}
.linocut footer p{flex:1;margin:0;color:#ffe4b7;font-size:clamp(12px,1.8vh,17px);line-height:1.42}
.linocut button.primary,.linocut button.primary:hover{color:#281c19;background:#ffce70}
.linocut button:disabled{cursor:default;opacity:.62}
.linocut figure.strike::after{content:"";position:absolute;top:0;bottom:0;width:9%;background:linear-gradient(to right,#25120932,#13080584,#916041,#201616ed,#110c093b);animation:impress .41s ease-in-out forwards}
@keyframes impress{from{left:0}to{left:91%;opacity:0}}
@media(prefers-reduced-motion:reduce){.linocut figure.strike::after{display:none}}
@media(max-width:670px){.linocut nav span,.linocut header span{display:none}}
</style>`;
// Presses have no timer and cannot interrupt a raid. Sheets are only written
// after an explicit keep action, never on preview or on stepping away.
export class PrintRoom {
  index = 0;
  pass = 0;
  warning = false;
  private title() {
    return `柳州版画 · ${editions[this.index]}`;
  }
  render(root: HTMLElement, inked = false) {
    const ready = this.pass === 3;
    const kept = ready && hasEdition(this.title());
    const full = ready && !kept && albumFull();
    const note = kept
      ? '已收入宅家相簿，可在家中固定到相框。'
      : full
        ? '相簿已满，仍可下载大图。'
        : this.warning
          ? '本机无法保存，仍可下载大图。'
          : ready
            ? '印好了，带一张回家吧。'
            : this.pass
              ? `第 ${this.pass} 版已干，压下手柄继续印。`
              : '挑一张柳州街景，分三次套印。';
    root.innerHTML = `<section>${style}<div class="linocut"><header><b>街景套印</b><span>柳州\u3000/\u3000联华印刷厂旧址</span><button id="leavePress">返回\u3000Esc</button></header>
      <nav>${editions.map((s, i) => `<button data-edition="${i}" aria-pressed="${this.index === i}">${s}<span>${subjects[i]}</span></button>`).join('')}</nav>
      <figure class="${inked ? 'strike' : ''}"><canvas id="proof" width="1792" height="1008" aria-label="${this.title()}"></canvas></figure>
      <footer><p role="status">${note}</p>
      ${ready ? `<button id="saveProof">下载大图</button><button class="primary" id="keepProof" ${kept || full ? 'disabled' : ''}>${kept ? '已收藏' : '收入相簿'}</button>` : `<button id="pullPlate" class="primary">${names[this.pass]}\u3000${this.pass + 1} / 3\u3000E</button>`}</footer>
      </div></section>`;
    const paper = root.querySelector('canvas')!;
    woodcut(paper.getContext('2d')!, this.index, paper.width, this.pass || 3);
  }
  action(root: HTMLElement, button: HTMLElement) {
    const selected = button.closest<HTMLElement>('[data-edition]')?.dataset.edition;
    if (selected !== undefined) {
      this.index = Number(selected);
      this.pass = 0;
      this.warning = false;
      this.render(root);
    } else if (button.id === 'pullPlate' && this.pass < 3) {
      this.pass++;
      this.render(root, true);
    } else if (this.pass === 3) {
      const canvas = root.querySelector('canvas')!;
      if (button.id === 'keepProof') {
        this.warning = !keepEdition(canvas, this.title());
        this.render(root);
      } else if (button.id === 'saveProof') {
        const a = document.createElement('a');
        a.download = `${this.title()}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      }
    }
  }
}
