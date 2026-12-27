import type { Journal } from './storage';

// The overlay is rebuilt on every menu change, and absent during play.
// Keep one live status line above it; allow exports only outside combat.
export function watchSave(journal: Journal, overlay: HTMLElement, refresh: () => void) {
  let line: HTMLElement | undefined;
  const update = () => {
    if (!journal.problem) return;
    if (!line) {
      line = document.createElement('aside');
      line.id = 'saveNotice';
      line.setAttribute('role', 'status');
      line.style.cssText = 'position:fixed;z-index:46;top:0;left:50%;transform:translateX(-50%);pointer-events:none;display:flex;align-items:center;gap:10px;background:#101e2afa;color:#ffdf9a;border-bottom:1px solid #e7b661;max-width:96vw;width:max-content;padding:0 10px;font-size:clamp(11px,1.55vh,14px);line-height:1.55';
      const text = document.createElement('span');
      const button = document.createElement('button');
      button.id = 'exportPage';
      button.type = 'button';
      button.textContent = '导出本页';
      button.style.cssText = 'background:#ffcf68;color:#101d29;font-size:inherit;margin:0;padding:1px 7px;white-space:nowrap;pointer-events:auto';
      button.onclick = () => journal.download();
      line.append(text, button);
      document.body.append(line);
      new MutationObserver(update).observe(overlay, { attributeFilter: ['hidden'] });
    }
    const game = overlay.hidden;
    const text = journal.problem === 'damaged'
      ? '无法读取存档，原文件已保留'
      : journal.problem === 'blocked'
        ? '浏览器无法保存'
        : journal.copyRemoved
          ? '本页副本已被移除或替换'
          : journal.copyFailed
            ? '本页副本未保存'
            : journal.copySaved
              ? '本页已另存副本'
              : '另一页已更新存档';
    const hint = journal.copySaved
      ? '街区档案 → 存档管理'
      : journal.problem === 'conflict' && !journal.copyFailed
        ? '本页新进度将另存'
        : game ? '请在菜单导出本页' : '关页前请导出';
    line.firstElementChild!.textContent = `${text} · ${hint}`;
    (line.lastElementChild as HTMLButtonElement).hidden = game;
  };
  journal.onStatus = () => {
    update();
    if (document.getElementById('backupTab')?.classList.contains('selected')) refresh();
  };
  update();
}
