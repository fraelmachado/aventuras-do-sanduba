/* Erupções determinísticas. O relógio avança apenas com a física da fase. */
(function(root){
'use strict';
const WARNING=1.05, FLIGHT=1.25, SPLASH=.48;
// Trecho 1 teaches with two stones; from trecho 2 on, any stone without a flag can be hit,
// and trecho 3 rests less between eruptions. Flags and the flask stone are never targets.
const targets=[2,4,6,7,8,9,11,12,13,14], COOLDOWN=[1.15,1.15,.6];
function create(){return {shot:null,cooldown:.35,sequence:0};}
function point(b,u){
 u=Math.max(0,Math.min(1,u));
 return {x:b.x+b.side*170*(1-u),y:b.y-255*(1-u)-490*u*(1-u),r:7+15*u};
}
function touches(p,x,y,r){
 const dx=x-Math.max(p.x+4,Math.min(x,p.x+p.w-4));
 const dy=y-Math.max(p.y+3,Math.min(y,p.y+p.h));
 return dx*dx+dy*dy<=r*r;
}
function step(s,dt){
 const lava=s.lava,p=s.player;
 if(!lava.shot){
  lava.cooldown=Math.max(0,lava.cooldown-dt);
  if(lava.cooldown>0)return false;
  // Aim at a stone, never chase the player after the warning.
  const opening=lava.sequence===0&&p.x<220;
  const i=opening?1:targets.find(i=>{const q=s.platforms[i],d=q.baseX+q.w/2-(p.x+p.w/2);return d>=-78&&d<(i===2?610:535);});
  if(i===undefined)return false;
  const q=s.platforms[i],at=(s.time+WARNING+FLIGHT)*q.speed+q.phase;
  lava.shot={i,x:q.baseX+q.w/2+Math.sin(at)*q.ax,y:q.baseY+Math.sin(at)*q.ay,
   side:lava.sequence++%2?1:-1,age:0};
  s.events.push('lavaWarning');return false;
 }
 const b=lava.shot,old=b.age;b.age+=dt;
 if(old<WARNING&&b.age>=WARNING)s.events.push('eruption');
 const u=(b.age-WARNING)/FLIGHT;
 if(u>=.38&&u<=1){const k=point(b,u);if(touches(p,k.x,k.y,k.r))return true;}
 if(u>=1){
  if(old<WARNING+FLIGHT)s.events.push('lavaImpact');
  const t=(b.age-WARNING-FLIGHT)/SPLASH;
  if(t<.55&&touches(p,b.x,b.y-5,18+20*t))return true;
  if(t>=1){lava.shot=null;lava.cooldown=COOLDOWN[s.activeSection]??1.15;}
 }
 return false;
}
const api={create,step,point,targets,COOLDOWN,WARNING,FLIGHT,SPLASH};
if(typeof module!=='undefined')module.exports=api;else root.SandubaLava=api;
})(typeof window!=='undefined'?window:globalThis);
