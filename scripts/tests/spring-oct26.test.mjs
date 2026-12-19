import test from 'node:test';
import assert from 'node:assert/strict';
import model from '../lib/sui-delivery-model.cjs';
import pilot from '../lib/sui-delivery-vault-pilot.cjs';
function onCloth() {
  const p=pilot.makeVaultPilot({complete:false,walkRoof:true});
  p.go(1470,300);p.go(1650,300);p.tick({interact:true});p.go(1710,200);
  for(let i=0;i<200;i++){const d=1840-p.s.player.x-p.s.player.vx*.12;p.tick({right:d>4,left:d<-4,run:true,jump:i<75});if(p.s.player.grounded&&p.s.player.y===566)break;}
  assert.equal(p.s.player.y,566); return p;
}
test('a deliberate jump from actual cloth contact reaches the next balcony without run',()=>{
  const p=onCloth();p.tick({jump:true,right:true});assert.ok(p.s.player.vy < -770);
  for(let i=0;i<200;i++){const d=2000-p.s.player.x-p.s.player.vx*.12;p.tick({right:d>4,left:d<-4,jump:true});if(p.s.player.grounded&&p.s.player.y===321)break;}
  assert.equal(p.s.player.y+44,365);assert.equal(p.s.player.grounded,true);assert.equal(p.s.player.health,3);assert.equal(p.s.deaths,0);
});
test('held jump still auto-bounces once and normal re-press cannot repeat in midair',()=>{
  const p=onCloth();p.s.player.jumpHeld=true;p.tick({jump:true},40);
  assert.ok(p.s.player.vy < -700); const before=p.s.player.vy;
  p.tick({},1);p.tick({jump:true},1);assert.ok(p.s.player.vy>before,'no second airborne spring impulse');
});
test('jump pressed shortly before landing uses the real cloth contact on the next step',()=>{
  const p=onCloth();p.s.player.y=560;p.s.player.vy=200;p.s.player.grounded=false;p.s.player.coyote=0;
  p.tick({jump:true},10);assert.ok(p.s.player.vy < -700);assert.equal(p.s.player.health,3);
});
test('coyote time after missing the cloth only permits the ordinary jump',()=>{
  const p=onCloth();p.s.player.x=1965;p.s.player.grounded=false;p.s.player.coyote=.1;p.tick({jump:true});
  assert.ok(p.s.player.vy > -600 && p.s.player.vy < -550);assert.ok(!p.s.events.some(e=>e.kind==='spring'));
});
test('unchanged automatic route still completes the whole first order',()=>{
  const p=pilot.makeVaultPilot({walkRoof:true});assert.equal(p.s.phase,'delivered');assert.equal(p.s.player.health,3);assert.equal(p.s.deaths,0);assert.ok(p.s.save.kindness);assert.ok(p.s.save.found.includes('old-sign'));
  assert.equal(model.deliveryLevel(p.s).id,'attic-soup');
});
