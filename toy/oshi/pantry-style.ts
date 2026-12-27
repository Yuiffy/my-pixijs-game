export const pantryStyle = `
#overlay.pantry{background:radial-gradient(ellipse at 57% 40%,#173238db,#04111aea);backdrop-filter:blur(7px);overflow:auto;align-items:safe center}
section.pantrySheet{display:grid;grid-template-columns:1.35fr 1fr;width:min(990px,95vw,155vh);max-width:none;margin:auto;color:#eef7ff;box-shadow:0 20px 80px #02081280;--pad:clamp(16px,3.2vh,34px);border:1px solid #5c899668;background:#0e1d2b}
.pantryMenu{padding:var(--pad);background:linear-gradient(145deg,#1b3443,#122637 75%);border-top:3px solid #66dbbc}
.pantryMenu header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:2.2vh}
.pantryMenu header button{font-size:13px;padding:7px 13px;margin:0}
.pantrySheet h2{font-size:clamp(22px,4.1vh,39px);line-height:1.24;margin:0.7vh 0 0;letter-spacing:1px}
.pantryList{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(6px,1.42vh,14px)}
.pantryList button{margin:0;position:relative;text-align:left;display:grid;justify-items:center;background:#0a1623;padding:4px 3px 9px;line-height:1.2;gap:3px;border-radius:6px;border-color:#93afbd3d}
.pantryList button:hover{background:#142f3b;color:white;border-color:var(--mint)}
.pantryList button[aria-pressed=true]{background:#183b41;color:#98ffdd;border-color:var(--mint);box-shadow:0 0 0 1px var(--mint)}
.pantryList i,.dishPhoto,.rationBadge{background-image:var(--food);background-size:300% 300%;background-repeat:no-repeat;display:block;aspect-ratio:1}
.pantryList i{height:auto;box-shadow:none;margin:0;width:min(12.3vh,10vw,109px);background-color:#0a1623;border-radius:50%}
.pantryList strong{font-size:clamp(12px,2vh,16px);font-weight:750}
.pantryList span{font-size:clamp(10px,1.64vh,13px);color:#99b5c5;font-variant-numeric:tabular-nums}
.pantryList em{position:absolute;right:0;top:0;background:var(--accent);font-size:10px;line-height:18px;color:#0a1a25;padding:0 6px;border-radius:0 5px 0 5px}
.platter{padding:var(--pad);display:flex;flex-direction:column;justify-content:center;background:linear-gradient(#0a1522 27%,#101e2d);border-top:3px solid var(--accent)}
.platter .dishPhoto{width:min(30vh,21vw,262px);margin:0 auto 2vh;mask-image:radial-gradient(ellipse,#000 65%,transparent 74%)}
.platter h3{font-size:clamp(24px,4.4vh,44px);margin:5px 0;letter-spacing:1px}
.platter p,.platter footer span,.diners span{color:#c1d3dc;font-size:clamp(12px,1.86vh,16px);line-height:1.54;margin:0}
.dishStats{display:flex;gap:clamp(12px,2.15vw,29px);padding:1.8vh 0;margin:2vh 0;border-block:1px solid #425462}
.dishStats span{display:block;font-size:12px;color:#99b8c6;margin-bottom:5px}
.dishStats b{font-size:clamp(14px,1.8vw,22px);white-space:nowrap;color:var(--mint);font-variant-numeric:tabular-nums}
.dishStats i{display:inline;height:auto;background:none;box-shadow:none;font-size:11px;margin-left:5px;font-style:normal}
.platter .chilli{display:flex;align-items:center;gap:6px;cursor:pointer;font-size:clamp(12px,1.8vh,15px);line-height:1.3;padding:7px 10px;color:#ffd9b6;background:#472a2966;border:1px solid #a15d4580;border-radius:6px;margin-top:1.1vh}
.platter .chilli:has(:checked){background:#733b2e81;border-color:#f1865d}
.platter .chilli:has(:disabled){opacity:.72;cursor:default}
.platter .chilli input{accent-color:#fe8961;cursor:inherit;width:15px;height:15px;margin:0}
.platter .chilli span{margin-left:auto;font-size:12px;color:#f2b89f}
.platter:has(.chilli) .dishPhoto{width:min(19vh,19vw,190px);margin-bottom:.8vh}
.platter:has(.chilli) .diners{margin-top:1vh;max-height:clamp(107px,18.6vh,144px)}
@media(max-width:800px){.platter .chilli{padding:5px 4px;gap:3px}.platter .chilli span{font-size:10px}.platter .chilli svg{display:none}}
@media(max-height:610px){.platter:has(.chilli) .dishPhoto{width:14vh}}
.platter footer{position:static;letter-spacing:0;text-shadow:none;margin-top:auto}
.platter footer span{font-size:12px;color:#a4bfce}
.platter button[data-mealapply]{background:var(--accent);color:#152536;font-size:17px;width:100%;margin:1.4vh 0 0;padding:clamp(9px,1.7vh,17px);border:0}
.platter button[data-mealapply]:hover{background:white}
.diners{border-top:1px solid #425462;margin:2vh 0 1.2vh;padding-top:1vh;max-height:14vh;overflow:auto}
.diners small{display:block;color:#87efd3;margin-bottom:5px}
.diners button{font-size:13px;margin:3px 5px 3px 0;padding:3px 9px 3px 4px;display:inline-flex;align-items:center;gap:6px;border-radius:17px}
.diners button img{width:24px;height:24px;border-radius:50%;background:#354852;object-fit:cover}
.diners button span{font-size:11px;color:#95e1cb;font-weight:500}
.diners button:hover span{color:inherit}
.pantryList button[data-surprise]{background:transparent;border-style:dashed;border-color:#7cb6c381;color:#f5dca0}
.pantryList button[data-surprise]:hover{background:#1d3a46}
.pantryList svg{width:min(9vh,6.7vw,74px);fill:#223b46;margin:auto}
.atHome .dishPhoto{width:min(25vh,20vw,230px)}
@media(max-height:620px){.atHome .dishPhoto{width:20vh}.diners{max-height:16vh}}
.shortcut #pantry{margin:0;padding:7px 12px;font-size:13px}
.trip48{display:flex;flex-wrap:wrap;align-items:center;gap:5px 14px;font-size:14px;margin:8px 0}.trip48 small{font-size:12px;color:#adc3d5;letter-spacing:1px}.trip48 span{border-bottom:1px dotted;cursor:help}
#pantry b{color:#ffd667}
#pantry:hover b{color:#3a4750}
.rationBadge{box-shadow:none;margin:0;display:inline-block;border-radius:50%;vertical-align:middle}
#gear .rationBadge{margin:-5px 3px -5px 0}
#action.mealTime{bottom:18%;display:flex;gap:9px;align-items:center;padding:5px 15px 5px 7px;font-size:14px;background:#071927cf;border-radius:30px;color:#ffda8d}
#action.mealTime progress{display:block;accent-color:var(--mint);height:5px;width:105px;margin-top:4px}
@media(max-width:720px){
  section.pantrySheet{width:96vw;grid-template-columns:1.24fr 1fr;--pad:10px}
  .pantryMenu header button{padding:5px;font-size:11px}.pantryList button{font-size:11px}.dishStats{gap:8px;flex-wrap:wrap}
}
`;
