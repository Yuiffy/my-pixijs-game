export const livingStyle = `
#overlay.center.living-menu{padding:3vh 2vw;justify-content:center;background:radial-gradient(ellipse at 26% 54%,#09212542,#010b17da);backdrop-filter:blur(7px)}
.livingMenu{--honey:#ffd576;--mint:#85efcd;--sub:#abc3c8;--gap:clamp(12px,1.42vw,27px);color:#f9f6ea;font-size:clamp(13px,1vw,17px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:1.4vh;max-height:94vh;width:min(1140px,96vw);padding:clamp(16px,2.1vw,34px);border:1px solid #a8cace42;border-radius:16px;background:linear-gradient(122deg,#122d38fc 0%,#0d202cfc 42%,#0f1925fc 100%);box-shadow:0 20px 70px #020c1aa1;line-height:1.36;text-align:left}
.livingMenu header,.livingMenu footer,.tvSeats,.tvTab,.tvPeople>div:first-child,.tvPick{display:flex;align-items:center;gap:12px}
.livingMenu button{margin:0;clip-path:none;min-width:0;border:1px solid #aed7df4a;line-height:1.34;padding:8px 14px;border-radius:7px;font-size:inherit;color:inherit;transition:background .15s,border-color .15s;background:#638e9e1b;position:relative}
.livingMenu button:hover,.livingMenu button:focus-visible{background:#244650;color:white;transform:none;border-color:#95e6e1aa}
.livingMenu button:focus-visible{outline:2px solid var(--honey);outline-offset:-3px}
.livingMenu button[disabled]{opacity:.5;cursor:default}
.livingMenu header{padding-bottom:1.45vh;border-bottom:1px solid #c3e5eb26;gap:16px}
.livingMenu .tvPlace{font-size:.79em;color:var(--mint);letter-spacing:.18em;display:block;font-weight:700}
.livingMenu header>strong{font-size:1.95em;letter-spacing:.018em;line-height:1.2}
.livingMenu header span{color:var(--sub)}
.livingMenu header>button,.livingMenu .tvPeople>div>small,.livingMenu footer>button:last-child{margin-left:auto}
.livingMenu small{font-size:.84em;letter-spacing:.04em;color:var(--sub)}
.livingMenu main{display:grid;grid-template-columns:1fr minmax(270px,30.3%);gap:var(--gap);min-height:0;position:relative}
.livingMenu .tvTab{margin-bottom:1.2vh;gap:8px;flex-wrap:wrap}
.livingMenu .tvTab button{padding:6px 13px;border-color:transparent;background:none;color:#c7d6dc}
.livingMenu .tvTab button.on{background:#fff1;border:1px solid #fed67a9c;color:var(--honey)}
.livingMenu .tvTab button:hover{background:#edf6ff16}
.tvCatalog{display:flex;flex-direction:column;min-height:0}
.tvGrid{display:grid;grid-auto-rows:min-content;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(9px,1.19vw,18px);min-height:0;overflow:auto;padding-right:3px;scrollbar-width:thin;scrollbar-color:#67878a transparent}
.livingMenu .tvCard{overflow:hidden;display:block;border-radius:11px;text-align:left;border:1px solid #adc5cf42;background:#122a35;padding:0}
.livingMenu .tvCard.is{border-color:var(--honey);box-shadow:inset 0 0 0 1px var(--honey)}
.livingMenu .tvCard:hover{border-color:#ffe2a2}
.tvCard canvas,.tvCard .tvLocal{display:block;position:relative;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;max-height:clamp(93px,20.8vh,255px);overflow:hidden}
.tvCard .tvLocal{height:clamp(93px,20.8vh,255px);background:linear-gradient(135deg,#132733,#34585e);display:grid;place-items:center}
.livingMenu .tvNo,.livingMenu .tvStatus{background:#081722ca;font-size:.82em;font-weight:600;color:#fff;position:absolute;top:9px;left:9px;display:inline-flex;padding:4px 7px;border-radius:4px}
.livingMenu .tvStatus{left:auto;right:9px;background:var(--honey);color:#412514}
.tvDetails{display:flex;justify-content:space-between;gap:6px;align-items:center;padding:9px 12px 4px;font-weight:700;font-size:1.11em;color:#faf7ed}
.tvDetails b{font-size:.72em;letter-spacing:.089em;color:var(--tint)}
.livingMenu .tvCard>small{display:block;padding:0 12px 10px;font-weight:400;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;letter-spacing:0}
.tvPeople{overflow:hidden;display:flex;flex-direction:column;min-height:0;border-left:1px solid #c3e5eb26;padding-left:var(--gap)}
.livingMenu .tvPeople>div:first-child{font-size:1.13em;min-height:32px}
.tvPeople small i{display:inline;height:auto;margin:0;background:none;box-shadow:none;font-style:normal;color:var(--mint);font-size:1.1em}
.tvSeats{height:clamp(46px,7.5vh,78px);padding:4px 3px 7px;gap:6px}
.tvSeats>button,.tvSeats>span{display:flex;align-items:center;justify-content:center;background:#060f174a;border:1px dashed #aac2c659;flex:1;height:100%;min-width:0;width:100%;max-width:84px;padding:0;border-radius:7px;color:#6b8a96;overflow:hidden}
.tvSeats>button{border-style:solid;border-color:#80b5b488;background:#204447}
.tvSeats button[data-chair]{background:#04131d70;color:var(--sub);border:1px dashed #afdae362;font-size:.94em}
.tvSeats button[data-chair][aria-pressed=true]{background:#ffd57620;color:var(--honey);border:1px solid var(--honey)}
.tvSeats img{width:100%;height:100%;object-fit:contain}
.tvSeats span.you{font-size:.91em;font-weight:bold;color:var(--honey);border:1px solid #e3bc70;background:#ffc65812}
.tvRoster{min-height:0;overflow:auto;display:flex;flex-direction:column;gap:5px;padding-right:6px;scrollbar-width:thin;scrollbar-color:#6c979a transparent}
.livingMenu .tvRoster button{display:grid;grid-template-columns:3.05em 1fr auto;align-items:center;gap:.58em;text-align:left;padding:6px 9px;flex-shrink:0;border-color:transparent}
.tvRoster button img{height:3.03em;width:3.03em;object-fit:contain;background:#0002;border-radius:50%}
.tvRoster button small{display:block;font-weight:400;letter-spacing:0;margin-top:3px}
.livingMenu .tvRoster .booked{color:var(--mint);border-color:#77f1c23f;background:#3deab616}
.livingMenu .tvRoster b{color:var(--mint);font-weight:500;font-size:.92em}
.livingMenu .tvRoster button span{min-width:0}
.livingMenu .tvRoster .idle{color:var(--sub)}
.livingMenu .tvRoster em{font-size:.9em;font-style:normal;font-weight:400;color:var(--honey)}
.livingMenu footer{position:static;inset:auto;letter-spacing:normal;font-size:inherit;text-shadow:none;border-top:1px solid #c3e5eb26;padding-top:1.5vh;color:var(--sub);min-width:0}
.livingMenu footer button:last-child{font-size:1.06em;padding:10px 22px;background:var(--honey);color:#12282c;white-space:nowrap}
.livingMenu footer button:last-child:hover{background:#ffe6a6}
.tvPick{margin-top:1.49vh;color:var(--sub);font-size:.95em;align-items:flex-start;line-height:1.52}
.tvPick b{color:var(--honey);white-space:nowrap}
.tvPick strong{color:var(--mint)}
.livingMenu.noTV{width:min(640px,91vw);height:min(742px,88vh)}
.livingMenu.noTV main,.livingMenu.moviesOnly main{grid-template-columns:1fr}
.livingMenu.noTV .tvPeople{border:none;padding-left:0}
.livingMenu.noTV .tvRoster{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start}
.livingMenu.moviesOnly{width:min(813px,93vw)}
.livingMenu .tvRoster .nothing{padding:1.4em 0;line-height:1.8;white-space:normal}
.tvHotkeys span{color:#d8eee9}
.tvFileTools{gap:7px;flex-wrap:wrap}
.livingMenu .tvFileTools button{padding:6px 10px}
@media(max-height:610px),(max-width:780px){.tvCatalog:has(.tvLocal){overflow-y:auto}.tvCatalog:has(.tvLocal) .tvGrid{flex-shrink:0}}
.livingMenu .tvLocal svg{width:24%;stroke:var(--mint);fill:none;stroke-width:1.3}
@media(max-height:680px){.livingMenu{padding:13px 19px;gap:9px}.livingMenu header{padding-bottom:8px}.livingMenu header>strong{font-size:1.58em}.livingMenu .tvCard>small{display:none}.tvCard .tvDetails{padding:7px 9px}.livingMenu footer{padding-top:8px}.tvPick{margin-top:7px}.tvGrid{gap:9px}.tvCard canvas,.tvCard .tvLocal{max-height:19.87vh}.livingMenu .tvTab{margin-bottom:7px}}
@media(max-width:780px){.livingMenu main{grid-template-columns:1fr minmax(205px,32%)}.livingMenu{padding:14px}.livingMenu .tvTab button{padding:6px}.livingMenu .tvTab{gap:4px}.tvGrid{grid-template-columns:1fr}.tvRoster button img{width:2.56em;height:2.56em}.livingMenu .tvRoster button{grid-template-columns:2.56em 1fr auto}.livingMenu header span{display:none}.livingMenu .tvCard>small{white-space:normal}}
`;
