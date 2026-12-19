// Execute a disposable copy of the shared skill client, adapted to repository testing constraints.
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const dir = path.join(os.homedir(), '.codex/skills/develop-web-game');
const out = 'output/oshi',
  test = 'tmp/oshi/quiet-client.mjs';
const script = fs
  .readFileSync(path.join(dir, 'scripts/web_game_playwright_client.js'), 'utf8')
  .replace('from "playwright"', 'from "playwright-core"')
  .replace(
    'args: ["--use-gl=angle", "--use-angle=swiftshader"]',
    'channel:"chrome",args:["--mute-audio","--disable-speech-api"]',
  )
  .replace(
    'await page.addInitScript({ content: makeVirtualTimeShim() });',
    `
 await page.addInitScript(()=>{
   let locked=null
   Object.defineProperty(document,'pointerLockElement',{get:()=>locked})
   Element.prototype.requestPointerLock=async function(){locked=this;document.dispatchEvent(new Event('pointerlockchange'))}
   document.exitPointerLock=()=>{locked=null;document.dispatchEvent(new Event('pointerlockchange'))}
   if(window.speechSynthesis)window.speechSynthesis.speak=()=>{}
 })
 `,
  )
  .replace(
    /async function captureScreenshot[\s\S]*?class ConsoleErrorTracker/,
    `async function captureScreenshot(page,canvas,outPath){
   const box=await canvas.boundingBox()
   if(!box.width||!box.height||!await page.locator('#hud').isVisible())throw Error('No HUD')
   const buf=await page.screenshot({path:outPath,fullPage:true})
   const stats=await (await import('sharp')).default(buf).stats()
   if(stats.channels[0].stdev<6||stats.channels[1].mean<10)throw Error('Bad capture')
   console.log(box)
 }
 class ConsoleErrorTracker`,
  );
if (
  script.includes('swiftshader') ||
  !script.includes('disable-speech-api') ||
  !script.includes('pointerLockElement') ||
  !script.includes('fullPage:true')
)
  throw Error('Client format changed');
fs.writeFileSync(test, script);
const steps = {
  steps: [
    { buttons: ['space'], frames: 5 },
    { buttons: [], frames: 3 },
    { buttons: ['left_mouse_button'], frames: 6, mouse_x: 640, mouse_y: 360 },
  ],
};
execFileSync(
  process.execPath,
  [
    test,
    '--url',
    pathToFileURL(path.resolve(out + '/' + (process.env.OSHI_BUILD || 'dev') + '.html')).href,
    '--click-selector',
    '#launch',
    '--iterations',
    '1',
    '--screenshot-dir',
    out,
    '--actions-json',
    JSON.stringify(steps),
  ],
  { stdio: 'inherit' },
);
const result = JSON.parse(fs.readFileSync(out + '/state-0.json'));
if (result.mode !== 'raid' || fs.existsSync(out + '/errors-0.json')) throw Error('Client failed');
console.log(result.mode, result.player.act, result.time, result.locked);
