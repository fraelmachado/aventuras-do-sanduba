/* Illustrated eruption: all animation samples the fixed simulation clock. */
window.SandubaEruptionArt=function(c,b,view){
 if(!b)return;
 const {camera,cameraY,mouthX,mouthY}=view,L=SandubaLava;
 const u=(b.age-L.WARNING)/L.FLIGHT,x=b.x-camera,y=b.y,pi=Math.PI;
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>n*n*(3-2*n);
 function oval(x,y,rx,ry,color){
  if(rx<=0||ry<=0)return;
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*pi);c.fill();
 }
 function glow(x,y,r,rgba){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgba+',.8)');g.addColorStop(.32,'rgba('+rgba+',.42)');g.addColorStop(1,'rgba('+rgba+',0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function pos(n){
  n=clamp(n);const p=L.point(b,n),d=ease(clamp(n/.38));
  const v=clamp(n/.38),arch=100*16*v*v*(1-v)*(1-v);
  return {x:mouthX*(1-d)+(p.x-camera)*d,y:(mouthY+cameraY-220*n)*(1-d)+p.y*d-arch,r:p.r};
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 const my=mouthY+cameraY;
 // The plume grows out of the bright fissure in the background painting.
 const charge=clamp(b.age/L.WARNING),flare=u<0?.16+.55*charge:Math.max(0,1-u*2.7);
 if(flare>0){
  // A white-hot core keeps the launch readable against the already bright painting.
  c.globalAlpha=flare;glow(mouthX,my,44+80*charge,'255,214,110');glow(mouthX,my,18+34*charge,'255,252,226');
  if(u>=0){
   // Separate molten jets rise, fan out, then arc back toward the rim.
   const e=clamp(u/.49);
   for(let k=-4;k<=4;k++){
    const h=74+(4-Math.abs(k))*14,dx=k*26+Math.sin(k*17)*10;
    const jet=(n)=>[mouthX+n*dx,my-4*h*n*(1-n*.86)];
    const first=Math.max(0,e-.48),last=e*(.84+.14*Math.cos(k));
    if(last<=first)continue;
    const [sx,sy]=jet(first),[ex,ey]=jet(last),[mx,rr]=jet((first+last)/2);
    c.globalAlpha=(1-e*.72)*flare;
    for(const [weight,col] of [[6,'#c54c26'],[3.5,'#ffb534'],[1.3,'#fff4b0']]){
     c.strokeStyle=col;c.lineWidth=weight;c.beginPath();c.moveTo(sx,sy);
     c.quadraticCurveTo(2*mx-(sx+ex)/2,2*rr-(sy+ey)/2,ex,ey);c.stroke();
    }
    oval(ex,ey,3.1,4.2,'#fff0a2');
   }
  }
  for(let j=0;j<13;j++){
   const phase=(b.age*(.78+(j%3)*.14)+j*.619)%1,spread=Math.sin(j*17.23);
   const px=mouthX+spread*(4+49*phase),py=my-2-(25+64*charge+(j%4)*6)*phase+20*phase*phase;
   c.globalAlpha=flare*Math.sin(pi*phase);
   c.strokeStyle=j%3?'#ffaf30':'#fff4a5';c.lineWidth=1.8+(1-phase)*2.4;
   c.beginPath();c.moveTo(px-spread*4,py+6);c.lineTo(px,py);c.stroke();
  }
 }
 c.globalAlpha=1;
 if(u<1){
  // Dark edging makes the warning readable against orange rock and sky.
  const sx=x,sy=y-3,pulse=(b.age*1.55)%1;
  const ring=(rx,ry,ink,lw)=>{c.beginPath();c.ellipse(sx,sy,rx,ry,0,0,2*pi);c.strokeStyle=ink;c.lineWidth=lw;c.stroke();};
  const beat=.5+.5*Math.sin(b.age*12);
  c.globalAlpha=.4+.35*beat;glow(sx,sy,62,'255,78,30');c.globalAlpha=1;
  oval(sx,sy,37,7,'#5a2229de');ring(38+10*pulse,7+5*pulse,'#4a1f27',8);ring(38+10*pulse,7+5*pulse,'#fff1b8',4);
  // Bobbing alert badge, high enough to stay clear of an ember on the same stone.
  const by=sy-118+Math.sin(b.age*7)*5;
  c.beginPath();c.moveTo(sx,by+31);c.lineTo(sx-10,by+13);c.lineTo(sx+10,by+13);c.closePath();c.fillStyle='#4a1f27';c.fill();
  oval(sx,by,18,18,'#4a1f27');oval(sx,by,14.5,14.5,'#ffd34d');
  c.fillStyle='#4a1f27';c.font='bold 21px Trebuchet MS';c.textAlign='center';c.textBaseline='middle';c.fillText('!',sx,by+1);
  for(const dir of [-1,1]){
   c.beginPath();c.moveTo(sx+dir*(27+5*pulse),sy-12);c.lineTo(sx+dir*(17+5*pulse),sy-7);c.lineTo(sx+dir*(27+5*pulse),sy-2);
   c.strokeStyle='#4a1f27';c.lineWidth=8;c.stroke();c.strokeStyle='#fff5bb';c.lineWidth=3.5;c.stroke();
  }
 }
 if(u>=0&&u<1){
  // Taper the ribbon along the real trajectory, including its foreshortened ascent.
  const tip=pos(u);
  for(let j=11;j>=2;j--){
   const n=clamp(u-j*.018),z=pos(n),fade=1-j/13;
   c.globalAlpha=.16*fade;oval(z.x+Math.sin(j*.8+u*3)*5,z.y-j*.8,tip.r*(.4+j*.042),tip.r*.7,'#543a4c');
  }
  c.globalAlpha=1;
  function ribbon(length,thickness,color,seed){
   const left=[],right=[];
   for(let j=0;j<=20;j++){
    const f=j/20,n=Math.max(0,u-f*length),a=pos(n),k=pos(Math.min(1,n+.003));
    const dx=k.x-a.x,dy=k.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
    const wiggle=Math.sin(f*15-u*16+seed)*f*tip.r*.36;
    const w=thickness*tip.r*(1-f)**.72*(.88+.12*Math.cos(f*19+seed));
    left.push([a.x+nx*(wiggle+w),a.y+ny*(wiggle+w)]);
    right.push([a.x+nx*(wiggle-w),a.y+ny*(wiggle-w)]);
    if(j===14||j===18)oval(a.x+nx*tip.r*.9,a.y+ny*tip.r*.9,2,2.6,'#ffce71');
   }
   c.fillStyle=color;c.beginPath();c.moveTo(...left[0]);for(const v of left.slice(1))c.lineTo(...v);
   for(const v of right.reverse())c.lineTo(...v);c.closePath();c.fill();
  }
  ribbon(.18,1.04,'#ae452f',1);ribbon(.15,.9,'#ff7825',2);ribbon(.115,.62,'#ffd45c',3);ribbon(.075,.31,'#fff1a1',1);
  const r=tip.r;
  glow(tip.x,tip.y,r*2.8,'255,206,110');
  c.save();c.translate(tip.x,tip.y);
  // A cream outline sets the real ball apart from the painted rocks in the sky.
  c.beginPath();c.arc(0,0,r*1.3+2,0,2*pi);c.strokeStyle='#3d1820';c.lineWidth=7;c.stroke();c.strokeStyle='#fff4c4';c.lineWidth=3.5;c.stroke();
  c.rotate(u*4*b.side);
  const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff5af');g.addColorStop(.31,'#ffbc42');g.addColorStop(.66,'#ef6325');g.addColorStop(1,'#a73831');
  c.beginPath();for(let j=0;j<12;j++){const a=j*pi/6,rad=r*(.95+.09*Math.sin(j*8));const xx=Math.cos(a)*rad,yy=Math.sin(a)*rad;j?c.lineTo(xx,yy):c.moveTo(xx,yy);}
  c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#783738';c.lineWidth=1.8;c.stroke();
  // Cooling basalt plates break up the surface around the glowing fissures.
  c.fillStyle='#573641';c.beginPath();c.moveTo(-r*.80,-r*.41);c.quadraticCurveTo(-r*.7,-r*.89,-r*.22,-r*.85);c.lineTo(-r*.04,-r*.53);c.lineTo(-r*.32,-r*.32);c.closePath();c.fill();
  c.fillStyle='#934632';c.beginPath();c.moveTo(r*.24,r*.72);c.lineTo(r*.34,r*.31);c.lineTo(r*.84,r*.12);c.lineTo(r*.70,r*.55);c.closePath();c.fill();
  c.fillStyle='#893e39';c.beginPath();c.moveTo(-r*.82,r*.12);c.lineTo(-r*.32,-r*.18);c.lineTo(-r*.05,r*.02);c.lineTo(-r*.35,r*.42);c.closePath();c.fill();
  c.beginPath();c.moveTo(r*.35,-r*.7);c.lineTo(r*.58,-r*.21);c.lineTo(r*.09,r*.31);c.strokeStyle='#fff19d';c.lineWidth=2;c.stroke();c.restore();
 }else if(u>=1){
  const v=clamp((b.age-L.WARNING-L.FLIGHT)/L.SPLASH);
  c.globalAlpha=1-v;
  glow(x,y-5,47+v*23,'255,130,39');
  oval(x,y-2,17+v*29,5*(1-v),'#ffcd5a');
  for(let j=0;j<16;j++){
   const vx=Math.sin(j*13.55)*(.45+(j%5)*.18),vy=27+(j%7)*7;
   const px=x+vx*68*v,py=y-3-vy*4*v*(1-v);
   oval(px,py,2+(1-v)*(2+j%3),2+(1-v)*4,j%3?'#ff9a35':'#fff4a4');
  }
  for(let j=0;j<4;j++){c.globalAlpha=.23*Math.sin(v*pi);oval(x+Math.sin(j*9)*v*25,y-8-v*(29+j*7),6+v*9,6+v*12,'#754a50');}
 }
 c.restore();
};
