const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const ui = {
  start: document.querySelector('#startScreen'), round: document.querySelector('#roundScreen'),
  p1hp: document.querySelector('#p1Health'), p2hp: document.querySelector('#p2Health'),
  p1ult: document.querySelector('#p1Ult'), p2ult: document.querySelector('#p2Ult'),
  p1w: document.querySelector('#p1Weapon'), p2w: document.querySelector('#p2Weapon'),
  p1s: document.querySelector('#p1Score'), p2s: document.querySelector('#p2Score'), roundNum: document.querySelector('#roundNum'),
  title: document.querySelector('#resultTitle'), sub: document.querySelector('#resultSub'), kicker: document.querySelector('#resultKicker')
};
const keys = new Set();
const gamepadStatus = document.querySelector('#gamepadStatus');
const mouse={x:W/2,y:H/2,left:false,active:false};
let controlMode='mouse', running = false, paused = false, last = 0, time = 0, round = 1, scores = [0,0], shake = 0, flash = 0, sound = true, lastRumble=0;
let players=[], bullets=[], particles=[], pickups=[], effects=[], spawnTimer=4, execution=null;
const obstacles=[{x:500,y:240,w:200,h:195},{x:195,y:130,w:150,h:55},{x:855,y:490,w:150,h:55},{x:160,y:465,w:95,h:95},{x:945,y:120,w:95,h:95}];
const weapons={
  pistol:{name:'脉冲手枪',color:'#f6c945',cool:.34,speed:760,damage:15,spread:.025,count:1,life:1.3,size:5},
  shotgun:{name:'散射霰弹',color:'#ffad3b',cool:.72,speed:700,damage:8,spread:.2,count:6,life:.48,size:5},
  laser:{name:'穿透激光',color:'#4ee2e5',cool:.62,speed:1150,damage:18,spread:0,count:1,life:.8,size:4,pierce:true},
  rocket:{name:'爆破火箭',color:'#ff5e52',cool:.9,speed:430,damage:26,spread:.02,count:1,life:1.8,size:9,blast:true},
  frost:{name:'减速冰晶',color:'#76a9ff',cool:.48,speed:620,damage:11,spread:.08,count:2,life:1.1,size:6,slow:true},
  rifle:{name:'战术长枪',color:'#76e39c',cool:.16,speed:920,damage:9,spread:.018,count:1,life:1.4,size:4}
};
const pickupTypes=['shotgun','laser','rocket','frost','rifle'];
class AudioFX{constructor(){this.ctx=null} tone(freq,d=.05,type='square',vol=.03){if(!sound)return; this.ctx ||= new (window.AudioContext||window.webkitAudioContext)(); const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+d);o.connect(g).connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+d)}}
const sfx=new AudioFX();
function makePlayer(id){return {id,x:id?1060:140,y:id?540:135,r:21,color:id?'#f05c4f':'#18c7c8',hp:100,ult:0,weapon:'pistol',ammo:Infinity,cool:0,dash:0,dashCd:0,blinkCd:0,slow:0,angle:id?Math.PI:0,moveAngle:id?Math.PI:0,padUltDown:false,padBlinkDown:false,trail:[]}}
function resetRound(carryUlt=false){const saved=carryUlt?players.map(p=>p?.ult||0):[0,0];players=[makePlayer(0),makePlayer(1)];players[0].ult=saved[0];players[1].ult=saved[1];bullets=[];particles=[];pickups=[];effects=[];execution=null;spawnTimer=2.5;paused=false;updateUI()}
function weaponLabel(p){return weapons[p.weapon].name+(Number.isFinite(p.ammo)?` · ${p.ammo} 发`:'')}
function updateUI(){ui.p1hp.style.width=players[0].hp+'%';ui.p2hp.style.width=players[1].hp+'%';ui.p1ult.style.width=players[0].ult+'%';ui.p2ult.style.width=players[1].ult+'%';ui.p1w.textContent=weaponLabel(players[0]);ui.p2w.textContent=weaponLabel(players[1]);ui.p1s.textContent=scores[0];ui.p2s.textContent=scores[1];ui.roundNum.textContent=round}
function circleRect(p,o){const x=Math.max(o.x,Math.min(p.x,o.x+o.w)),y=Math.max(o.y,Math.min(p.y,o.y+o.h));return Math.hypot(p.x-x,p.y-y)<p.r}
function blocked(p){return p.x<p.r+18||p.x>W-p.r-18||p.y<p.r+18||p.y>H-p.r-18||obstacles.some(o=>circleRect(p,o))}
function movePlayer(p,dx,dy,dt){if(!dx&&!dy)return;const len=Math.hypot(dx,dy);dx/=len;dy/=len;let speed=260*(p.slow>0?.56:1)*(p.dash>0?3.15:1);const ox=p.x,oy=p.y;p.x+=dx*speed*dt;if(blocked(p))p.x=ox;p.y+=dy*speed*dt;if(blocked(p))p.y=oy;p.trail.push({x:p.x,y:p.y,a:p.dash>0?.55:.16});if(p.trail.length>9)p.trail.shift()}
function blinkPlayer(p){if(!running||paused||execution||p.blinkCd>0)return;const direction=p.id===0?p.moveAngle:p.angle,ox=p.x,oy=p.y,dx=Math.cos(direction),dy=Math.sin(direction);let bx=ox,by=oy;for(let i=1;i<=14;i++){p.x=ox+dx*i*11;p.y=oy+dy*i*11;if(blocked(p)){p.x=bx;p.y=by;break}bx=p.x;by=p.y}p.blinkCd=1.7;effects.push({type:'ring',x:ox,y:oy,r:8,life:.35,max:.35,color:p.color},{type:'ring',x:p.x,y:p.y,r:8,life:.35,max:.35,color:p.color});burst(ox,oy,p.color,24,300);burst(p.x,p.y,p.color,28,340);shake=8;sfx.tone(390,.16,'sine',.055)}
function fire(p){if(p.cool>0)return;const type=p.weapon,w=weapons[type];p.cool=w.cool;for(let i=0;i<w.count;i++){const a=p.angle+(i-(w.count-1)/2)*w.spread+((Math.random()-.5)*w.spread*.45);bullets.push({owner:p.id,x:p.x+Math.cos(a)*28,y:p.y+Math.sin(a)*28,vx:Math.cos(a)*w.speed,vy:Math.sin(a)*w.speed,life:w.life,weapon:type,hit:new Set()})}burst(p.x+Math.cos(p.angle)*27,p.y+Math.sin(p.angle)*27,w.color,7,150);sfx.tone(type==='rocket'?90:type==='laser'?650:type==='rifle'?280:180,w.cool*.18,type==='laser'?'sawtooth':'square',.035);if(Number.isFinite(p.ammo)){p.ammo--;if(p.ammo<=0){p.weapon='pistol';p.ammo=Infinity}updateUI()}}
function burst(x,y,color,n=10,speed=180){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=Math.random()*speed;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+Math.random()*.4,max:.65,color,size:2+Math.random()*4})}}
function explode(b){effects.push({type:'ring',x:b.x,y:b.y,r:8,life:.32,max:.32,color:'#ff6558'});burst(b.x,b.y,'#ff6558',26,310);for(const p of players){const d=Math.hypot(p.x-b.x,p.y-b.y);if(d<105&&p.id!==b.owner)damage(p,Math.max(1,Math.round((b.damage??weapons.rocket.damage)*(1-d/140))),b.owner,!!b.ultimate)}}
function damage(p,amount,owner,isUltimate=false){if(amount<=0||execution)return;const before=p.hp;p.hp=Math.max(0,p.hp-amount);const dealt=before-p.hp;if(players[owner])players[owner].ult=Math.min(100,players[owner].ult+dealt*1.25);if(p.id===0&&isUltimate)rumbleController(720,1,.7);shake=Math.min(14,shake+5);flash=.1;burst(p.x,p.y,p.color,10,220);sfx.tone(70,.12,'sawtooth',.045);updateUI();if(p.hp<=0)startExecution(owner,p.id,isUltimate)}
function startExecution(winner,loser,isUltimate){if(execution)return;running=false;const w=players[winner];execution={winner,loser,isUltimate,t:0,startedAt:performance.now(),duration:isUltimate?2.05:1.75,impactAt:.22,impact:false,color:weapons[w.weapon].color,weapon:w.weapon};effects=[];if(particles.length>70)particles=particles.slice(-70);mouse.left=false;keys.clear();sfx.tone(isUltimate?62:95,isUltimate?.42:.25,'sawtooth',isUltimate?.075:.05)}
function completeRound(winner,isUltimate){scores[winner]++;const match=scores[winner]>=3;ui.kicker.textContent=isUltimate?'ULTIMATE EXECUTION':match?'MATCH COMPLETE':'ROUND OVER';ui.title.textContent=`玩家${winner?'二':'一'}${match?'赢得比赛':'完成处决'}`;ui.sub.textContent=match?`${scores[0]} : ${scores[1]} · 最终比分`:`当前比分 ${scores[0]} : ${scores[1]}`;document.querySelector('#nextBtn').firstChild.textContent=match?'重新比赛 ': '下一回合 ';ui.round.classList.add('show');updateUI()}
function updateExecution(dt){const e=execution;if(!e)return;e.t=Math.max(e.t+dt,(performance.now()-e.startedAt)/1000);const slowDt=Math.min(dt,.05)*.24,l=players[e.loser];if(!e.impact&&e.t>=e.impactAt){e.impact=true;shake=e.isUltimate?15:9;flash=e.isUltimate?.24:.14;burst(l.x,l.y,e.color,e.isUltimate?42:26,e.isUltimate?280:210);effects.push({type:'execution',x:l.x,y:l.y,r:12,life:.8,max:.8,color:e.color});sfx.tone(e.isUltimate?48:72,.28,'square',.055)}particles.forEach(p=>{p.x+=p.vx*slowDt;p.y+=p.vy*slowDt;p.vx*=.97;p.vy*=.97;p.life-=slowDt});particles=particles.filter(p=>p.life>0);effects.forEach(x=>{x.life-=slowDt;if(x.type==='execution')x.r+=180*slowDt});effects=effects.filter(x=>x.life>0);shake*=.9;flash-=dt;if(e.t>=e.duration){completeRound(e.winner,e.isUltimate);execution=null}}
function addUltBullet(p,type,a,damage,scale=1){const w=weapons[type];bullets.push({owner:p.id,x:p.x+Math.cos(a)*32,y:p.y+Math.sin(a)*32,vx:Math.cos(a)*w.speed*scale,vy:Math.sin(a)*w.speed*scale,life:w.life*1.35,weapon:type,damage,size:w.size*1.5,hit:new Set(),ultimate:true})}
function useUltimate(p){
  if(!running||paused||p.ult<100)return;
  const type=p.weapon,w=weapons[type],target=players[1-p.id];p.ult=0;shake=18;flash=.25;
  if(p.id===0)rumbleController(900,1,.82);
  effects.push({type:'aura',x:p.x,y:p.y,r:18,life:.7,max:.7,color:w.color,label:w.name+' · 终极'});
  burst(p.x,p.y,w.color,55,430);sfx.tone(type==='laser'?880:110,.55,type==='frost'?'sine':'sawtooth',.09);
  if(type==='pistol'){
    for(let i=0;i<32;i++)addUltBullet(p,'pistol',Math.PI*2*i/32,9,1.1);
  }else if(type==='shotgun'){
    for(let i=0;i<24;i++)addUltBullet(p,'shotgun',p.angle+(i-11.5)*.055,10,1.25);
    effects.push({type:'cone',x:p.x,y:p.y,angle:p.angle,life:.35,max:.35,color:w.color});
  }else if(type==='laser'){
    effects.push({type:'laser',x:p.x,y:p.y,angle:p.angle,life:.58,max:.58,color:w.color});
    const dx=Math.cos(p.angle),dy=Math.sin(p.angle),rx=target.x-p.x,ry=target.y-p.y,forward=rx*dx+ry*dy,side=Math.abs(rx*dy-ry*dx);
    if(forward>0&&side<58)damage(target,48,p.id,true);
  }else if(type==='rocket'){
    for(let i=0;i<11;i++)addUltBullet(p,'rocket',p.angle+(i-5)*.11,16,.78+Math.random()*.28);
    effects.push({type:'cone',x:p.x,y:p.y,angle:p.angle,life:.5,max:.5,color:w.color});
  }else if(type==='frost'){
    effects.push({type:'frost',x:p.x,y:p.y,r:20,life:1.1,max:1.1,color:w.color});
    if(Math.hypot(target.x-p.x,target.y-p.y)<470){target.slow=4;damage(target,25,p.id,true)}
  }else if(type==='rifle'){
    for(let i=0;i<26;i++)addUltBullet(p,'rifle',p.angle+(i-12.5)*.012,7,1.55);
    effects.push({type:'rail',x:p.x,y:p.y,angle:p.angle,life:.42,max:.42,color:w.color});
  }
  updateUI();
}
function spawnPickup(){let x,y,tries=0;do{x=100+Math.random()*(W-200);y=90+Math.random()*(H-180);tries++}while((obstacles.some(o=>circleRect({x,y,r:35},o))||players.some(p=>Math.hypot(p.x-x,p.y-y)<130))&&tries<50);pickups.push({x,y,type:Math.random()<.24?'medkit':pickupTypes[Math.floor(Math.random()*pickupTypes.length)],life:11,bob:Math.random()*6.3})}
function activeGamepad(){const pads=navigator.getGamepads?.();return pads?[...pads].find(p=>p&&p.connected&&p.mapping==='standard')||[...pads].find(p=>p&&p.connected):null}
function rumbleController(duration=500,strong=1,weak=.6){try{const now=Date.now();if(now-lastRumble<120)return;lastRumble=now;const pad=activeGamepad(),actuator=pad?.vibrationActuator;if(actuator?.playEffect){const result=actuator.playEffect('dual-rumble',{startDelay:0,duration,strongMagnitude:strong,weakMagnitude:weak});result?.catch?.(()=>{})}else{const result=pad?.hapticActuators?.[0]?.pulse?.(Math.max(strong,weak),duration);result?.catch?.(()=>{})}}catch{}}
function axis(v){return Math.abs(v||0)<.16?0:v}
function update(dt){if(paused)return;time+=dt;if(execution){updateExecution(dt);return}if(!running)return;spawnTimer-=dt;if(spawnTimer<=0){if(pickups.length<3)spawnPickup();spawnTimer=4+Math.random()*2.5}
  const pad=activeGamepad();
  players.forEach((p,i)=>{p.cool-=dt;p.dash-=dt;p.dashCd-=dt;p.blinkCd-=dt;p.slow-=dt;let dx=0,dy=0,shoot=false,dash=false;if(!i){if(controlMode==='keyboard'){dx=keys.has('KeyD')-keys.has('KeyA');dy=keys.has('KeyS')-keys.has('KeyW');shoot=keys.has('Space');dash=keys.has('ShiftLeft');if(Math.hypot(dx,dy)>.1)p.moveAngle=Math.atan2(dy,dx)}if(pad){const lx=axis(pad.axes[0]),ly=axis(pad.axes[1]);if(lx||ly){dx=lx;dy=ly;p.moveAngle=Math.atan2(ly,lx)}shoot=shoot||!!pad.buttons[7]?.pressed;const blink=!!pad.buttons[6]?.pressed||pad.buttons[6]?.value>.35;if(blink&&!p.padBlinkDown)blinkPlayer(p);p.padBlinkDown=blink;const ult=!!pad.buttons[3]?.pressed;if(ult&&!p.padUltDown)useUltimate(p);p.padUltDown=ult}p.angle=Math.atan2(players[1].y-p.y,players[1].x-p.x)}else if(controlMode==='mouse'){dx=keys.has('KeyD')-keys.has('KeyA');dy=keys.has('KeyS')-keys.has('KeyW');shoot=mouse.left;if(mouse.active)p.angle=Math.atan2(mouse.y-p.y,mouse.x-p.x)}else{dx=keys.has('ArrowRight')-keys.has('ArrowLeft');dy=keys.has('ArrowDown')-keys.has('ArrowUp');shoot=keys.has('NumpadAdd')||keys.has('Plus');dash=keys.has('ShiftRight');if(Math.hypot(dx,dy)>.1)p.angle=Math.atan2(dy,dx)}if(dash&&p.dashCd<=0){p.dash=.15;p.dashCd=1.65;sfx.tone(300,.08,'sine',.03)}movePlayer(p,dx,dy,dt);if(shoot)fire(p)});
  for(let i=bullets.length-1;i>=0;i--){if(execution)break;const b=bullets[i],w=weapons[b.weapon],hitSize=b.size??w.size;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let remove=b.life<=0||b.x<0||b.x>W||b.y<0||b.y>H;if(!remove&&obstacles.some(o=>b.x>o.x&&b.x<o.x+o.w&&b.y>o.y&&b.y<o.y+o.h))remove=true;for(const p of players)if(!remove&&p.id!==b.owner&&!b.hit.has(p.id)&&Math.hypot(p.x-b.x,p.y-b.y)<p.r+hitSize){b.hit.add(p.id);damage(p,b.damage??w.damage,b.owner,!!b.ultimate);if(w.slow)p.slow=b.ultimate?2.5:1.3;if(!w.pierce)remove=true;if(execution)break}if(remove){if(w.blast)explode(b);else burst(b.x,b.y,w.color,b.ultimate?10:4,b.ultimate?170:90);bullets.splice(i,1)}}if(execution)bullets=[];
  for(let i=pickups.length-1;i>=0;i--){const q=pickups[i];q.life-=dt;for(const p of players)if(Math.hypot(p.x-q.x,p.y-q.y)<p.r+24){if(q.type==='medkit'){if(p.hp>=100)continue;p.hp=Math.min(100,p.hp+32);burst(q.x,q.y,'#76e39c',30,250);sfx.tone(720,.25,'sine',.05)}else{p.weapon=q.type;p.ammo=5;p.cool=.2;burst(q.x,q.y,weapons[q.type].color,24,240);sfx.tone(520,.17,'sine',.05)}pickups.splice(i,1);updateUI();break}if(pickups[i]&&q.life<=0)pickups.splice(i,1)}
  particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt});particles=particles.filter(p=>p.life>0);effects.forEach(e=>{e.life-=dt;if(e.type==='ring'||e.type==='aura')e.r+=380*dt;if(e.type==='frost')e.r+=460*dt});effects=effects.filter(e=>e.life>0);shake*=.85;flash-=dt
}
function grid(){ctx.fillStyle='#202731';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#2d3540';ctx.lineWidth=1;for(let x=0;x<W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.fillStyle='#252d37';for(let i=0;i<40;i++){const x=(i*137)%W,y=(i*71)%H;ctx.fillRect(x,y,2,2)}}
function drawObstacle(o){ctx.fillStyle='#111820';ctx.fillRect(o.x+8,o.y+9,o.w,o.h);ctx.fillStyle='#3b4550';ctx.fillRect(o.x,o.y,o.w,o.h);ctx.strokeStyle='#59636d';ctx.lineWidth=3;ctx.strokeRect(o.x+2,o.y+2,o.w-4,o.h-4);ctx.fillStyle='#2a333d';ctx.fillRect(o.x+12,o.y+12,o.w-24,o.h-24);ctx.strokeStyle='#424c56';ctx.lineWidth=1;for(let x=o.x+20;x<o.x+o.w;x+=35){ctx.beginPath();ctx.moveTo(x,o.y+12);ctx.lineTo(x-22,o.y+o.h-12);ctx.stroke()}ctx.fillStyle='#f6c945';ctx.fillRect(o.x+8,o.y+8,18,4);ctx.fillRect(o.x+8,o.y+8,4,18)}
function drawPlayer(p){
  for(const t of p.trail){ctx.globalAlpha=t.a;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(t.x,t.y,p.r*.8,0,7);ctx.fill();t.a*=.86}ctx.globalAlpha=1;
  const ax=p.x+Math.cos(p.angle)*88,ay=p.y+Math.sin(p.angle)*88;
  ctx.strokeStyle=weapons[p.weapon].color+'55';ctx.lineWidth=1;ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(ax,ay);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle=weapons[p.weapon].color;ctx.beginPath();ctx.moveTo(ax-5,ay);ctx.lineTo(ax+5,ay);ctx.moveTo(ax,ay-5);ctx.lineTo(ax,ay+5);ctx.stroke();
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='#0b1016';ctx.fillRect(2,-8,p.weapon==='rifle'?48:34,16);ctx.fillStyle=weapons[p.weapon].color;ctx.fillRect(15,-5,p.weapon==='rifle'?38:23,10);ctx.restore();
  ctx.shadowColor=p.ult>=100?'#b36bff':p.color;ctx.shadowBlur=p.ult>=100?32:18;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#17202a';ctx.beginPath();ctx.arc(p.x,p.y,p.r-7,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 15px Barlow Condensed';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.id+1,p.x,p.y);
  if(p.ult>=100){ctx.strokeStyle='#f6c945';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r+7,time*3,time*3+Math.PI*1.5);ctx.stroke()}
  if(p.slow>0){ctx.strokeStyle='#76a9ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r+6,0,7);ctx.stroke()}if(p.dashCd>0){ctx.strokeStyle=p.color+'66';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r+10,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-p.dashCd/1.65));ctx.stroke()}
}
function drawPickup(q){const med=q.type==='medkit',w=med?{color:'#76e39c'}:weapons[q.type],bob=Math.sin(time*3+q.bob)*5,icon=med?'✚':{shotgun:'≋',laser:'↯',rocket:'◆',frost:'✦',rifle:'➤'}[q.type];ctx.save();ctx.translate(q.x,q.y+bob);ctx.rotate(time*.35);ctx.shadowColor=w.color;ctx.shadowBlur=22;ctx.fillStyle='#121820';ctx.strokeStyle=w.color;ctx.lineWidth=3;ctx.beginPath();ctx.rect(-20,-20,40,40);ctx.fill();ctx.stroke();ctx.rotate(-time*.35);ctx.fillStyle=w.color;ctx.font='900 18px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(icon,0,0);ctx.font='800 8px Barlow Condensed';ctx.fillText(med?'+32':'5',12,14);ctx.restore()}
function drawEffect(e){
  const a=Math.max(0,e.life/e.max);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=e.color;ctx.fillStyle=e.color;ctx.shadowColor=e.color;ctx.shadowBlur=25;
  if(e.type==='laser'){ctx.translate(e.x,e.y);ctx.rotate(e.angle);ctx.lineWidth=18+18*a;ctx.beginPath();ctx.moveTo(25,0);ctx.lineTo(1500,0);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=4+5*a;ctx.stroke()}
  else if(e.type==='rail'){ctx.translate(e.x,e.y);ctx.rotate(e.angle);for(let i=-2;i<=2;i++){ctx.globalAlpha=a*(1-Math.abs(i)*.14);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(20,i*10);ctx.lineTo(1500,i*18);ctx.stroke()}}
  else if(e.type==='cone'){ctx.translate(e.x,e.y);ctx.rotate(e.angle);ctx.globalAlpha=a*.35;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(360,-115);ctx.lineTo(360,115);ctx.closePath();ctx.fill()}
  else{ctx.lineWidth=e.type==='frost'?16:8;ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.stroke();if(e.type==='frost'){ctx.globalAlpha=a*.13;ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fill()}}
  if(e.label){ctx.shadowBlur=0;ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.font='900 20px Noto Sans SC';ctx.textAlign='center';ctx.fillText(e.label,e.x,e.y-48-e.r*.15)}ctx.restore();ctx.globalAlpha=1;
}
function drawMouseReticle(){if(controlMode!=='mouse'||!mouse.active||execution)return;const p=players[1],ready=Math.max(0,1-p.blinkCd/1.7);ctx.save();ctx.globalAlpha=.38;ctx.translate(mouse.x,mouse.y);ctx.strokeStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=7;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.moveTo(-22,0);ctx.lineTo(-8,0);ctx.moveTo(22,0);ctx.lineTo(8,0);ctx.moveTo(0,-22);ctx.lineTo(0,-8);ctx.moveTo(0,22);ctx.lineTo(0,8);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=.55;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18,-Math.PI/2,-Math.PI/2+Math.PI*2*ready);ctx.stroke();ctx.restore()}
function drawExecutionOverlay(){const e=execution;if(!e)return;const t=Math.min(1,e.t/e.duration),l=players[e.loser],fade=Math.sin(t*Math.PI);ctx.save();ctx.fillStyle=`rgba(5,8,13,${.08+fade*.14})`;ctx.fillRect(0,0,W,H);ctx.globalAlpha=Math.min(1,e.t/.35)*(1-Math.max(0,(t-.72)/.28));ctx.fillStyle=e.isUltimate?'#f6c945':'#fff';ctx.textAlign='center';ctx.font=`900 ${e.isUltimate?25:20}px Noto Sans SC`;ctx.fillText(e.isUltimate?'大招终结 · 慢动作':'终结 · 慢动作',W/2,72);ctx.strokeStyle=e.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(l.x,l.y,34+t*24,0,7);ctx.stroke();ctx.restore()}
function draw(){ctx.save();ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);grid();obstacles.forEach(drawObstacle);pickups.forEach(drawPickup);bullets.forEach(b=>{const w=weapons[b.weapon];ctx.strokeStyle=w.color;ctx.lineWidth=b.size??w.size;ctx.shadowColor=w.color;ctx.shadowBlur=b.ultimate?28:15;ctx.beginPath();ctx.moveTo(b.x-b.vx*.018,b.y-b.vy*.018);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.shadowBlur=0});effects.forEach(drawEffect);players.forEach(drawPlayer);particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size)});ctx.globalAlpha=1;drawMouseReticle();drawExecutionOverlay();if(paused){ctx.fillStyle='#10151ddd';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.font='900 48px Noto Sans SC';ctx.textAlign='center';ctx.fillText('已暂停',W/2,H/2);ctx.font='500 16px Noto Sans SC';ctx.fillStyle='#9fa9b3';ctx.fillText('按 P 继续',W/2,H/2+42)}if(flash>0){ctx.fillStyle='#fff2';ctx.fillRect(0,0,W,H)}ctx.restore()}
function loop(ts){const elapsed=Math.min(.25,(ts-last)/1000||0);last=ts;update(execution?elapsed:Math.min(.025,elapsed));draw();requestAnimationFrame(loop)}
document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','NumpadAdd','Equal','ShiftLeft','ShiftRight','Digit8','Numpad8','KeyF','KeyP'].includes(e.code))e.preventDefault();if(e.code==='KeyP'&&running)paused=!paused;if(!e.repeat&&e.code==='KeyF')useUltimate(players[0]);if(!e.repeat&&controlMode==='mouse'&&e.code==='Space')useUltimate(players[1]);if(!e.repeat&&controlMode==='keyboard'&&(e.code==='Digit8'||e.code==='Numpad8'))useUltimate(players[1]);if(e.code==='Equal'&&e.key==='+')keys.add('Plus');keys.add(e.code)});
document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Equal')keys.delete('Plus')});
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height;mouse.active=true});
canvas.addEventListener('pointerdown',e=>{if(controlMode!=='mouse')return;e.preventDefault();if(e.button===0)mouse.left=true;if(e.button===2){const p=players[1];p.angle=Math.atan2(mouse.y-p.y,mouse.x-p.x);blinkPlayer(p)}});
window.addEventListener('pointerup',e=>{if(e.button===0)mouse.left=false});
canvas.addEventListener('pointerleave',()=>mouse.left=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('gamepadconnected',e=>{const haptic=e.gamepad.vibrationActuator||e.gamepad.hapticActuators?.length;gamepadStatus.textContent=`🎮 ${e.gamepad.id.slice(0,20)}${haptic?' · 震动可用':''}`;gamepadStatus.classList.add('connected')});
window.addEventListener('gamepaddisconnected',()=>{gamepadStatus.textContent='🎮 玩家一：等待手柄';gamepadStatus.classList.remove('connected')});
document.querySelectorAll('.mode-option').forEach(button=>button.onclick=()=>{controlMode=button.dataset.mode;mouse.left=false;canvas.style.cursor=controlMode==='mouse'?'none':'default';document.querySelectorAll('.mode-option').forEach(b=>b.classList.toggle('active',b===button));const p1=document.querySelector('#p1Controls'),p2=document.querySelector('#p2Controls');if(controlMode==='mouse'){p1.innerHTML='<span class="dot cyan-bg"></span><b>玩家一</b><kbd>左摇杆</kbd> 移动/闪现方向 <kbd>自动</kbd> 瞄准 <kbd>RT</kbd> 射击 <kbd>LT</kbd> 闪现 <kbd>Y</kbd> 大招';p2.innerHTML='<span class="dot coral-bg"></span><b>玩家二</b><kbd>WASD</kbd> 移动 <kbd>鼠标</kbd> 瞄准 <kbd>左键</kbd> 射击 <kbd>右键</kbd> 闪现 <kbd>空格</kbd> 大招';document.querySelector('#modeStatus').textContent='玩家二：键鼠'}else{p1.innerHTML='<span class="dot cyan-bg"></span><b>玩家一</b><kbd>WASD</kbd> 移动 <kbd>自动</kbd> 瞄准 <kbd>空格</kbd> 射击 <kbd>左 Shift</kbd> 冲刺 <kbd>F</kbd> 大招';p2.innerHTML='<span class="dot coral-bg"></span><b>玩家二</b><kbd>方向键</kbd> 移动 <kbd>+</kbd> 射击 <kbd>右 Shift</kbd> 冲刺 <kbd>8</kbd> 大招';document.querySelector('#modeStatus').textContent='双键盘模式'}});
document.querySelector('#startBtn').onclick=e=>{e.currentTarget.blur();ui.start.classList.remove('show');resetRound();running=true};
document.querySelector('#nextBtn').onclick=e=>{e.currentTarget.blur();ui.round.classList.remove('show');const newMatch=scores[0]>=3||scores[1]>=3;if(newMatch){scores=[0,0];round=1}else round++;resetRound(!newMatch);running=true};
document.querySelector('#soundBtn').onclick=e=>{sound=!sound;e.currentTarget.classList.toggle('off',!sound);e.currentTarget.textContent=sound?'♪':'×'};
resetRound();requestAnimationFrame(loop);
