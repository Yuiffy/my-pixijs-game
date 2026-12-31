// Scoped to the turntable. Keep the title and in-game overlays unaltered.
export const fittingStyles = `
#overlay.outfits{
  --gap:clamp(6px,1.27vh,15px);--unit:clamp(13px,min(1.2vw,2vh),18px);
  display:grid;grid-template-columns:1fr clamp(430px,42%,700px);align-items:stretch;
  padding:0;overflow:hidden;background:linear-gradient(115deg,#03142288,transparent 33%,#0816211a 47%,#081621eb 68%);
  font-size:var(--unit);color:#f5f8fc
}
.outfits button{transition:background-color .12s linear;margin:0;min-width:0;font-size:1em;padding:.58em;color:#e5f4f8;border:1px solid #b3d3e733;
background:#27405366;white-space:nowrap;font-weight:600}
.outfits button[aria-pressed=true]{background:#2c4855;color:white;border-color:var(--fit);box-shadow:inset 0 -2px var(--fit)}
.outfits button:is(:hover,:focus-visible){background:#3c5966;color:white;outline-color:var(--fit)}
.fitRail,.fitPicker,.fitModel,.fitControls{min-width:0}
.fitModel{position:relative;min-height:0;display:grid;grid-template-rows:1fr auto;padding:0 0 3.2vh}
.fitHeader{position:absolute;top:5.1vh;left:5vw;line-height:1.21;pointer-events:none;text-shadow:0 2px 10px #07131e}
.fitHeader span{font-size:.81em;letter-spacing:.19em;font-weight:700;color:var(--fit)}
.fitHeader strong{display:block;font-size:clamp(30px,5.6vh,68px);margin:.15em 0;letter-spacing:.01em;transform:skew(-6deg)}
#fitStage{min-height:0;cursor:grab;touch-action:none}
#fitStage:active{cursor:grabbing}
.fitControls{text-align:center;white-space:nowrap}
.fitControls button{padding:.64em 1.18em;background:#0a1c2c99}
.fitDrag{padding:0 0 1.5vh;font-size:.82em;color:#bcdbed}
.fitRail{padding:5vh clamp(25px,3vw,58px) 4.4vh;display:grid;grid-template-rows:auto minmax(0,1fr) auto;
background:linear-gradient(145deg,#102232fa,#0c1927fa 65%,#152634ff);border-left:1px solid #cbdee432;min-height:0}
.fitTitle,.fitSave,.fitLabel,.fitList button,.fitGear button,.fitSave button{display:flex;align-items:center}
.fitTitle,.fitSave,.fitLabel,.fitSave button{justify-content:space-between}
.fitTitle{padding-bottom:1.8vh;border-bottom:1px solid #ffffff26}
.fitTitle b{font-size:clamp(22px,3.7vh,43px);letter-spacing:.06em}
.fitTitle button{background:none;padding:.4em 1em;font-size:.95em}
.fitPicker{align-self:center;max-height:100%;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#446278 transparent;padding:0 1px}
.fitLabel{font-size:1.03em;margin:calc(1.54*var(--gap)) 0 var(--gap);letter-spacing:.07em;font-weight:bold;color:#f5f8fb}
.fitLabel span{font-size:.8em;color:#9ebaca;font-weight:400;letter-spacing:normal}
.fitList{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(.77*var(--gap))}
.fitList button{justify-content:center;gap:.4em;padding:var(--gap) .3em}
.fitLook svg{width:clamp(26px,3.1vw,55px);height:clamp(26px,4.2vh,51px)}
.fitBody{display:flex;gap:2em;align-items:center;margin-top:var(--gap)}
.fitBody .fitLabel{margin:0}.fitFrames{grid-template-columns:1fr 1fr;flex:1}
.fitSuit svg{width:1.6em;height:1.6em;stroke:currentColor;stroke-width:1.65;fill:none;stroke-linejoin:round}
.fitSuit [aria-pressed=true] svg{color:var(--fit)}
.fitCoat{grid-template-columns:repeat(5,1fr)}
.fitCoat .neon{background:linear-gradient(112deg,#57296488,#36469d42,#21727068);color:#f6dfff}
.fitCoat .neon[aria-pressed=true]{background:linear-gradient(112deg,#934b87,#474691,#377f81)}
.fitCoat .neon span{background:linear-gradient(130deg,#fe5896,#b97aff,#48fff0)!important}
.fitCoat .neon[data-locked] span{border:1px dashed #ebd5ff;border-radius:2px;background:none!important;position:relative}
.fitCoat .neon[data-locked] span:after{position:absolute;content:"";inset:2px;border-radius:50%;background:linear-gradient(130deg,#ff52a6,#85f9ff)}
.fitLabel #coatStatus{font-size:.77em}.fitLabel #coatStatus.trying{color:#ffdfa1}
@media(max-width:1140px){.fitCoat button{font-size:.94em;padding-inline:.1em;white-space:nowrap}}
.fitCoat span{width:1.05em;height:1.05em;box-shadow:0 0 0 1px #e0edf945 inset;border-radius:100%}
.fitGear img{width:clamp(32px,3.4vw,58px);height:clamp(32px,3.4vw,58px);border-radius:50%;background:#79939942;object-fit:cover}
.fitGear button{background:linear-gradient(110deg,color-mix(in srgb,var(--tag) 16%,transparent),#29435338);line-height:1.6}
.fitGear button[aria-pressed=true]{background:linear-gradient(115deg,color-mix(in srgb,var(--tag) 26%,transparent),#26505a66)}
.fitGear span{font-size:.74em;text-align:left;color:var(--tag);font-weight:500}
.fitGear b{display:block;font-size:1.37em;color:white;letter-spacing:.04em;font-weight:bold}
.fitStreet button{font-size:.93em}
.fitStreet span{font-weight:400;font-size:.8em;color:#9eb8c9}
#fitInfo{line-height:1.65;margin:calc(1.7 * var(--gap)) 0;min-height:6.1em;font-size:.97em;color:#cedee5}
#fitInfo b{color:var(--fit);font-size:1.12em}
#fitInfo>div{margin:0 0 .45em}
#fitInfo span{font-size:.85em;color:#98b5c6;padding-left:1.35em}
#fitInfo button{float:right;padding:.18em .75em;font-size:.91em;color:var(--fit)}
.fitSave{padding-top:2.15vh;border-top:1px solid #ffffff26}
.fitSave span{font-size:.87em;line-height:1.62;color:#b5ccda}
.fitSave b{display:block;color:#fff;font-size:1.18em}
.fitSave button{font-size:1.18em;font-weight:800;padding:.8em 1.5em;width:49%;color:#102336;
background:var(--accent);clip-path:polygon(0 0,100% 0,100% 74%,93% 100%,0 100%)}
.fitSave button:hover{background:#ffe3a5;color:#0d2332}
@media(min-width:901px) and (min-aspect-ratio:1/1){
  #overlay.outfits{--gap:clamp(5px,.89vh,12px);--unit:clamp(12px,min(1.22vw,1.98vh),18px)}
  .fitRail{padding-top:3.5vh;padding-bottom:3.4vh}
  .fitRail:not(.fitWardrobe) .fitLabel{margin:.86vh 0 .56vh}
  .fitRail:not(.fitWardrobe) .fitBody .fitLabel{margin:0}
  .fitRail:not(.fitWardrobe) .fitGear img{width:min(3vw,5vh);height:min(3vw,5vh)}
  .fitRail:not(.fitWardrobe) .fitList button{padding:.61vh .19em}
  #fitInfo{min-height:0;margin:1.61vh 0}
  #fitInfo>div{margin-bottom:.2em}
  .fitSave{padding-top:1.7vh}
  .fitLook svg{height:min(4vh,41px)}
}
@media(max-height:670px){
  #overlay.outfits{--gap:6px}.fitRail{padding:2.9vh 2.5vw}
  .fitTitle{padding-bottom:1.1vh}.fitSave{padding-top:1.4vh}.fitLabel{margin:9px 0 6px}
  .fitGear img{width:34px;height:34px}#fitInfo{min-height:0;margin:1.6vh 0}.fitControls button{padding:.55em .82em}
}
@media(max-width:900px){
  #overlay.outfits{grid-template-columns:1fr min(398px,51vw);--unit:13px}.fitRail{padding-left:2vw;padding-right:2vw}
  .fitControls button{padding:.5em .47em}.fitControls{display:flex;justify-content:center}.fitDrag{display:none}.fitLook svg{width:24px}.fitGear img{width:30px;height:30px}
}
@media(max-aspect-ratio:1/1),(max-width:700px) and (min-height:560px) {
  #overlay.outfits{grid-template-columns:1fr;grid-template-rows:41% 59%;--gap:6px;--unit:13px}
  .fitRail{border-left:0;border-top:1px solid #cae6ec38;padding:1.4vh 4vw}.fitHeader{left:4vw;top:3.5vh}
  .fitHeader strong{font-size:25px}.fitHeader span,.fitDrag{display:none}.fitModel{padding-bottom:1.2vh}
  .fitTitle{padding-bottom:1vh}.fitTitle b{font-size:18px}.fitSave{padding-top:1vh}.fitPicker{align-self:stretch}
  .fitSave button{padding:.49em 1em}.fitSave b{display:block}.fitSave span{line-height:1.35}.fitGear img{width:28px;height:28px}.fitTitle button{padding:.3em 1em}
}
@media(pointer:coarse) and (min-height:770px) and (orientation:portrait){
  .fitList button,.fitTitle button{min-height:36px}
  .fitLook button,.fitSuit button,.fitSave button{min-height:41px}
  .fitControls button{min-height:34px;min-width:54px}
  .fitBody{margin-top:10px}
}
@media(max-width:790px){
  .fitControls button span{display:none}
}
@media(max-width:435px){
  .fitControls button{padding:.52em .47em;font-size:.93em}
  .fitSuit button,.fitLook button,.fitStreet button,.fitGear button{padding-inline:1px;gap:.2em;font-size:.93em}
  .fitList{grid-template-columns:repeat(3,minmax(0,1fr))}
  .fitFrames{grid-template-columns:repeat(2,minmax(0,1fr))}
  .fitCoat{grid-template-columns:repeat(5,minmax(0,1fr))}
  .fitLabel #coatStatus{font-size:.72em}
}
@media(max-width:356px){
  .fitControls button{min-width:0}
  .fitControls button{padding:.5em .37em;font-size:.83em}
  .fitLook svg,.fitSuit svg,.fitGear img{width:17px;height:18px}
  .fitCoat button{font-size:.82em}
  .fitSave span{font-size:.77em}
}
@media(max-width:700px) and (max-height:559px){
  #overlay.outfits{grid-template-columns:1fr 54vw;--unit:11px;--gap:5px}.fitDrag,.fitHeader span,.fitGear img{display:none}
  .fitHeader{top:3vh;left:2.2vw}.fitHeader strong{font-size:19px}.fitSuit svg{width:1.25em}.fitBody{gap:.6em}.fitControls button{padding:.42em .27em;font-size:.89em}.fitTitle b{font-size:17px}
}
`;
