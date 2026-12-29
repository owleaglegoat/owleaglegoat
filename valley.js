// All coordinates in the scene are generated locally. Screen space for the
// distant sky, perspective projection for the river, trees and approaching dust.
const {sin,cos,PI,min,max,abs,sqrt} = Math;
const tau = 2*PI;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = n => max(0,min(1,n));
const smooth = n => clamp(n)**2*(3-2*clamp(n));
function random(seed) {
  return () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
}
function surface(width,height) {
  const layer = document.createElement('canvas');
  layer.width = Math.ceil(width);
  layer.height = Math.ceil(height);
  return layer.getContext('2d');
}
function gradient(ctx,x,y,x2,y2,stops) {
  const g = ctx.createLinearGradient(x,y,x2,y2);
  stops.forEach(([where,color]) => g.addColorStop(where,color));
  return g;
}
function glow(c,x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function shape(c,color,points) {
  c.fillStyle=color;
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();
  c.fill();
}
function ellipse(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,tau);
  c.fill();
}

// Irregular snow lines, avalanche chutes and ridges are rasterized once per
// theme and viewport. Layers move at different rates as the camera banks.
function mountains(w,h,light,layer) {
  const c = surface(w,h);
  const rand = random(9641+layer*346);
  const day = [
    ['#d98788','#ffded3','#fff1d4','#eeb3a1','#ffcba3'],
    ['#795576','#c48e9b','#ffebd0','#b3a2c4','#f9b894'],
    ['#37365c','#905779','#edc0bf','#817b99','#a58297']
  ];
  const night = [
    ['#53548a','#8689b9','#c1baff','#9192c2','#ada4da'],
    ['#242e66','#635699','#c1d8ff','#767aba','#6d78a8'],
    ['#131b41','#363779','#988bda','#565b99','#384875']
  ];
  const [dark,lit,snow,ice,mist] = (light?day:night)[layer];
  const peaks = [];
  const height = x => (1-.76*Math.exp(-(((x-.64)/.12)**2))) *
    (.35+.55*rand())*(1-layer*.21);
  // Side faces share boundaries so the silhouette stays unbroken.
  for(let x=-.15;x<1.25;x+=.08+.12*rand()) {
    const a=height(x);
    peaks.push([x,1-a],[x+.04+.04*rand(),1-a*(.28+.32*rand())]);
  }
  peaks.sort((a,b)=>a[0]-b[0]);
  // Lean the divisions between faces downhill. Adjacent faces share the
  // same foot of each spur so no daylight shows through the ridge.
  const feet=peaks.map(([x,y],i)=>{
    const gap=min(x-(peaks[i-1]?.[0]??x),(peaks[i+1]?.[0]??x)-x);
    return w*x+sin(i*1.67+layer+.7)*min(w*gap*.47,h*(1-y)*.56);
  });
  function fracture(a,b,d,depth) {
    if(!depth)return [a];
    const m=[mix(a[0],b[0],.36+rand()*.28),mix(a[1],b[1],.5)+(rand()-.5)*d];
    return [...fracture(a,m,d*.54,depth-1),...fracture(m,b,d*.54,depth-1)];
  }
  for(let i=1;i<peaks.length;i++){
    const p=peaks[i-1], q=peaks[i];
    const line=fracture([p[0]*w,p[1]*h],[q[0]*w,q[1]*h],h*.108,6);
    line.push([q[0]*w,q[1]*h]);
    const sunny=(p[0]<.64)===(p[1]<q[1]);
    const shift=(sunny?1:-1)*(p[0]<.64?1:-1)*w*.037;
    const baseX=mix(p[0],q[0],.5)*w+shift;
    shape(c,sunny?lit:dark,[...line,[feet[i]+.5,h],[feet[i-1]-.5,h]]);
    for(let n=0;n<line.length-1;n++){
      const [x,y]=line[n];
      const [xx,yy]=line[n+1];
      const l=h-y;
      const f=mix(baseX,x,.38)+(rand()-.5)*w*.013;
      c.globalAlpha=.23+.4*rand();
      shape(c,yy-y>0?lit:dark,[[x-1,y],[xx+1,yy],[f,h]]);
      const ridge=clamp((.88-y/h)*1.4)*(.14+.68*rand());
      c.globalAlpha=.6+.4*rand();
      shape(c,sunny?snow:ice,[[x-.5,y],[xx+.5,yy],[mix(x,f,ridge*.42)+rand()*3,y+l*ridge*.48],
        [mix(x,f,ridge),y+l*ridge],[x+(f-x)*ridge*.21-1,y+l*ridge*.28]]);
    }
    c.globalAlpha=1;
  }
  c.globalCompositeOperation='source-atop';
  c.fillStyle=gradient(c,0,0,0,h,[[0,mist+'00'],[.65,mist+'22'],[1,mist+'ec']]);
  c.fillRect(0,0,w,h);
  return c.canvas;
}

function evergreen(color,seed) {
  const c=surface(90,192), rand=random(seed);
  c.fillStyle=color;
  c.fillRect(43,18,4,174);
  for(let y=3;y<175;y+=1.6+rand()*3){
    for(const s of [-1,1]){
      const length=(.55+.45*rand())*(y*.23+2);
      const x=45+s*length;
      const rise=length*(.35+rand()*.38);
      shape(c,color,[[45,y-3],[x,y+rise],[x-s*length*.43,y+rise+1],
        [x+s*2,y+rise+4],[45,y+9+rise*.3]]);
    }
  }
  return c.canvas;
}

function aurora(c,w,h,t) {
  c.save();
  c.globalCompositeOperation='screen';
  const dx=max(1,Math.ceil(w/550));
  for(let n=0;n<2;n++){
    const a=gradient(c,0,-h*.77,0,h*.045,[[0,'#681bc800'],[.46,'#8426ed2a'],
      [.79,n?'#4df2dc9a':'#9474ffae'],[.94,n?'#42ffc288':'#ff65fc6a'],[1,'#00f8ff00']]);
    c.fillStyle=a;
    for(let x=0;x<w;x+=dx){
      const u=x/w;
      const phase=6.8*u+.48*t+n*2.8;
      const y=h*(.65-.3*u+.15*sin(phase+1.3*cos(phase*1.55-t*.3))+.028*cos(u*36-t*.53)+.14*n);
      c.globalAlpha=(.56+.22*cos(u*14+.4*t)+.1*sin(u*280+t*.6)+.08*cos(x*3.2));
      c.translate(x,y);c.fillRect(0,-h*.77,dx,h*.82);c.translate(-x,-y);
    }
  }
  c.restore();
}

// Each wing has a shoulder, elbow and wrist. Primaries follow the wrist with
// a delay. Inner flight feathers spread on the downstroke and close on recovery.
function raptor(c,x,y,span,time,bank,light) {
  const warm = ['#281728','#4c2d2b','#713f2e','#b56c35','#ffcc84'];
  const cool = ['#332d69','#7165a2','#aaa4d3','#e6e2ff','#fffdff'];
  const color=light?warm:cool;
  const phase=time*(light?7.4:6.5);
  const flap=smooth((sin(time*1.65+.6)+.4)*1.15);
  const lift=sin(phase)*flap;
  const hand=sin(phase-.95)*flap;
  const fold=flap*(.5+.5*cos(phase));
  const scale=span/300;
  c.save();
  c.translate(x,y+scale*lift*3);
  c.rotate(bank);
  c.scale(scale,scale);
  function feather(ax,ay,bx,by,width,base,tip,glint) {
    const length=Math.hypot(bx-ax,by-ay);
    c.save(); c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax));
    c.fillStyle=gradient(c,0,-width,0,width,[[0,glint],[.29,tip],[1,base]]);
    c.beginPath(); c.moveTo(0,-width*.25);
    c.bezierCurveTo(.35*length,-width,.72*length,-width*.66,length,-.2*width);
    c.bezierCurveTo(length*1.04,0,.84*length,width*.79,.3*length,width*.5);
    c.lineTo(0,0);c.fill();
    c.strokeStyle=base+'a6'; c.lineWidth=.44;
    c.beginPath(); c.moveTo(0,0);c.quadraticCurveTo(length*.54,-width*.34,length*.94,-width*.13);c.stroke();
    if(!light && width>4){
      for(let j=1;j<4;j++){
        const k=length*(.46+j*.123);
        c.beginPath();c.moveTo(k,-width*.55);c.lineTo(k+width*.31,-width*.04);
        c.strokeStyle='#4e437881';c.lineWidth=.84;c.stroke();
      }
    }
    c.restore();
  }
  // White fan tail, seen foreshortened from above and behind.
  for(let i=-6;i<=6;i++){
    feather(0,15,i*3+bank*18,(light?54:46)-i*i*.31,7.2,'#655981','#d7dbf2','#fffcee');
  }
  for(const s of [-1,1]){
    c.save();
    c.scale(s,1);
    const ex=52-6*fold, ey=-6+19*lift+s*bank*14;
    const wx=94-14*fold, wy=ey-9+24*hand;
    const length=1-.15*fold-.095*abs(hand);
    const point=u=>u<.57?[mix(5,ex,u/.57),mix(-4,ey,u/.57)]:
      [mix(ex,wx,(u-.57)/.43),mix(ey,wy,(u-.57)/.43)];
    const trail=u=>[12+u*(wx-2),mix(22,wy+31,u)+9*sin(u*PI)];
    const edge=gradient(c,0,min(-5,wy),0,max(24,wy+25),[[0,color[3]],[.48,color[2]],[1,color[0]]]);
    c.fillStyle=edge;c.beginPath();c.moveTo(3,-7);
    c.quadraticCurveTo(ex*.64,ey-5,ex,ey-5);
    c.quadraticCurveTo(wx-8,wy-11,wx+18,wy-4);
    c.lineTo(wx+16,wy+19);c.quadraticCurveTo(ex,ey+38,5,21);c.fill();
    // Splayed tips and overlapping secondaries.
    for(let i=10;i>=0;i--){
      const u=i/10;
      const tipX=wx+length*(56-40*u*u+9*sin(PI*u)-(light?0:8));
      const tipY=wy-10+46*u+hand*22*(1-u);
      feather(wx-10,wy+5+u*11,tipX,tipY,light?7:9,color[0],color[1],color[3]);
    }
    for(let i=16;i>=0;i--){
      const u=i/16, [a,b]=point(u), [px,py]=trail(u);
      feather(a,b,px,py+3*sin(5*u),8,color[0],color[1],color[3]);
    }
    for(let layer=0;layer<3;layer++){
      const n=19+layer*3;
      for(let i=n;i>=0;i--){
        const u=i/n,[a,b]=point(u),[px,py]=trail(u);
        const k=.81-layer*.245;
        feather(a,b-3,px+5*u, mix(b,py,k),5.8-layer*.67,color[1],color[2+Number(layer===2)],color[4]);
      }
    }
    c.lineWidth=1;c.strokeStyle=color[4];c.beginPath();c.moveTo(5,-5);
    c.quadraticCurveTo(ex*.72,ey-5,ex,ey-5);
    c.quadraticCurveTo(wx-7,wy-11,wx+19,wy-5);c.stroke();
    c.restore();
  }
  const back=gradient(c,-14,0,15,0,[[0,color[1]],[.5,color[3]],[1,color[0]]]);
  ellipse(c,0,10,15,23,back);
  for(let j=0;j<4;j++){
    for(let i=-3;i<=3;i++){
      const x=i*3.6;
      feather(x,13-j*6,x+sin(i)*1.9,31-j*6-abs(x)*.34,4.3,color[1],color[2],color[3]);
    }
  }
  const head=gradient(c,-9,-16,9,1,[[0,'#ffffff'],[.56,light?'#fff1ce':'#e7eaff'],[1,light?'#b28d68':'#9991cb']]);
  ellipse(c,-bank*8,-6,light?9.5:14,light?12:13,head);
  for(let i=-4;i<=4;i++){
    const x=i*(light?2.1:2.9)-bank*8;
    feather(x,-8,x*1.22,8-abs(i)*1.23,3.3,light?'#b99e8d':'#9894c2','#f7f2fb','#fff');
  }
  c.restore();
}

export function createValley(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)throw Error('No canvas');
  const rand=random(38223);
  const stars=Array.from({length:340},()=>[rand(),rand(),.3+rand()**3*1.45,rand()*5]);
  const motes=Array.from({length:125},()=>[rand()*2-1,rand()-.5,rand(),.04+rand()*.16]);
  const ripples=Array.from({length:290},()=>[rand()*2-1,rand(),rand()]);
  const moon=new Image();
  moon.src='./assets/luna.webp';
  let w,h,portrait,focus,horizon,unit,lastTime,land,trees,theme,bx,by,bank,lastX;
  let targetX=0,targetY=0,lastInput=-10;
  const controller=new AbortController();
  const point=event=>{
    if(event.pointerType==='touch' && event.type==='pointermove' && !event.buttons)return;
    const box=canvas.getBoundingClientRect();
    targetX=(event.clientX-box.left)/box.width;
    targetY=(event.clientY-box.top)/box.height;
    lastInput=lastTime ?? -10;
  };
  canvas.addEventListener('pointerdown',point,{signal:controller.signal});
  canvas.addEventListener('pointermove',point,{signal:controller.signal});
  function reset() {
    bx=focus;by=horizon-.07*h;bank=0;lastX=bx;lastInput=-10;lastTime=undefined;
  }
  function resize() {
    const box=canvas.getBoundingClientRect();
    const ratio=min(1.65,devicePixelRatio||1,sqrt(1850000/(box.width*box.height)));
    w=canvas.width=max(1,Math.round(box.width*ratio));
    h=canvas.height=max(1,Math.round(box.height*ratio));
    portrait=matchMedia('(max-aspect-ratio:1/1),(max-width:740px) and (min-height:570px)').matches;
    unit=min(w,h);
    focus=w*(portrait?.5:.697);
    horizon=h*(portrait?.385:.556);
    land=null;
    reset();
  }
  function sky(t,day,sunX,sunY) {
    const r=unit*(portrait?.078:.063);
    c.fillStyle=gradient(c,0,0,0,horizon,day?[[0,'#294582'],[.37,'#cb898f'],[.75,'#ffb17a'],[1,'#ffe2a0']]:
      [[0,'#060931'],[.38,'#232063'],[.76,'#804293'],[1,'#fbaaa5']]);
    c.fillRect(0,0,w,horizon+1);
    if(!day){
      for(const [u,v,s,p] of stars){
        const x=u*w+5*sin(t*.2+p),y=v*horizon*.91;
        c.globalAlpha=(.65+.35*cos(t*1.33+p+u*5))*(1-v*.66);
        ellipse(c,x,y,s,s,'#fffbff');
        if(s>1.58)glow(c,x,y,s*6,'#ccccff99');
      }
      c.globalAlpha=1;
      aurora(c,w,horizon,t);
      const f=(t+1.3)%6;
      if(f<1.4){
        const x=focus+w*(.29-f*.32),y=horizon*(.02+.31*f);
        c.globalAlpha=sin(f*PI/1.4);
        shape(c,gradient(c,x,y,x+unit*.19,y-horizon*.14,[[0,'white'],[1,'#b3c7ff00']]),
          [[x,y-1.3],[x+unit*.19,y-horizon*.14],[x,y+1.3]]);
        c.globalAlpha=1;
      }
    }
    c.save();
    c.globalCompositeOperation='screen';
    glow(c,sunX,sunY,r*6,day?'#ff9952da':'#85a3ff77');
    glow(c,sunX,sunY,r*2.2,day?'#ffc764':'#adb5ff94');
    if(day){
      c.save();c.translate(sunX,sunY);
      c.rotate(t*.03);
      for(let j=0;j<21;j++){
        c.rotate(2.39);
        const end=r*(2+2.3*sin(j*35)**2);
        shape(c,gradient(c,0,0,end,0,[[0,'#fff6ae55'],[1,'#ffe29500']]),[[0,0],[end,-r*.21],[end,r*.21]]);
      }
      c.restore();
    }
    c.restore();
    if(!day && moon.naturalWidth)c.drawImage(moon,sunX-r,sunY-r,2*r,2*r);
    else ellipse(c,sunX,sunY,r,r,day?'#ffffdf':'#e7e5ff');
    glow(c,sunX,sunY,r*1.25,day?'#ffffddbd':'#f9fbff3d');
  }
  function lake(t,day,sunX) {
    c.fillStyle=gradient(c,0,horizon,0,h,day?[[0,'#ffc984'],[.24,'#cf7e75'],[.63,'#674476'],[1,'#27264c']]:
      [[0,'#9079be'],[.32,'#493b8c'],[.66,'#282762'],[1,'#0f1437']]);
    c.fillRect(0,horizon,w,h-horizon);
    c.save();
    c.translate(sunX,horizon);c.scale(.3,1);
    glow(c,0,0,h*.6,day?'#fff48da8':'#67e5f782');
    c.restore();
    for(const [u,v,k] of ripples){
      const z=((v-t*.12)%1+1)%1;
      const down=.028/(z+.055)-.026;
      const y=horizon+down*h;
      const x=sunX+(u+.2*sin(t*2+v*68))*w*(.061+down*.26);
      c.globalAlpha=(1-abs(u))*(.35+.25*sin(t*2.9+u*100));
      c.fillStyle=day?'#fff5ca':'#a3fffc';
      c.fillRect(x,y,(2+down*70)*k,1+down*5);
    }
    c.globalAlpha=1;
  }
  // The camera moves along a winding valley. Project successive banks and
  // trees far-to-near. Fixed world seeds keep every tree attached to the ground.
  function forest(t,day) {
    const focal=unit*1.06;
    const river=z=>14*sin(z*.021)+5*cos(z*.039);
    const forward=t*12.5;
    const center=river(forward);
    const height=14+1.7*sin(t*.71);
    const pivot=focus+(focus-bx)*.14;
    const colors=day?['#1c142e','#362346','#593355','#874757','#ac6066','#c67d73']:
      ['#040b23','#0a1031','#161d48','#28265a','#42366e','#65508b'];
    for(let row=64;row>=0;row--){
      const q=row+Math.floor(forward/5)+1;
      const world=q*5;
      const z=world-forward;
      if(z<4)continue;
      const k=focal/z;
      const x=pivot+(river(world)-center)*k;
      const y=horizon+height*k;
      const base=min(5,Math.floor(z/54));
      const width=20+4.3*sin(.032*world);
      // Join to the actual next cross-section of the water, even on tight bends.
      const nextK=focal/max(1,z-5);
      const nextWidth=20+4.3*sin(.032*(world-5));
      const nextCenter=pivot+(river(world-5)-center)*nextK;
      const nextY=horizon+height*nextK;
      const near=smooth((320-z)/81);
      for(const side of [-1,1]){
        const edge=x+side*width*k;
        if((side===1 && edge>w+40)||(side===-1 && edge<-40))continue;
        const far=side>0?w+40:-40;
        const slope=.22+.12*cos(world*.052+side*2.3);
        const offset=abs(far-edge);
        const bankY=y-1.4*k;
        const nextEdge=nextCenter+side*nextWidth*nextK;
        const rise=min(offset,64*k);
        c.globalAlpha=near;
        shape(c,colors[base],[[edge,y],[edge+side*2*k,bankY],[edge+side*rise,bankY-slope*rise],
          [far,bankY-slope*rise],[far,nextY+2],[nextEdge,nextY+.5]]);
        const noise=random(Math.imul(q,219991)+side*30241);
        let distance=1;
        for(let j=0;j<27 && distance*k<offset;j++){
          distance+=1.6+noise()*4.4;
          const px=edge+side*distance*k,py=bankY-slope*distance*k+k;
          const th=(2+noise()**1.5*7.2)*k*min(1,distance*.17);
          c.drawImage(trees[base],px-th*.23,py-th,th*.46,th);
        }
      }
    }
    c.globalAlpha=1;
  }
  function particles(t,day) {
    c.save();
    c.globalCompositeOperation='screen';
    for(const [u,v,start,size] of motes){
      const z=(start+1-(t*.14)%1)%1;
      const x=focus+(u*.35*w+unit*.025*sin(t*.81+start*5))/(z+.035);
      const y=horizon+(v+.15)*unit*.6/(z+.035);
      if(x<0 || x>w || y<0 || y>h)continue;
      const radius=min(unit*.009,unit*.006*size/(z+.08));
      c.globalAlpha=smooth(4*(1-z))*(.57+.35*sin(t*2+u*17));
      glow(c,x,y,6*radius,day?'#ffbf5688':'#61eafc88');
      ellipse(c,x,y,radius,radius,day?'#fff9c2':'#e9f6ff');
    }
    c.restore();
  }
  function draw(t,day) {
    if(!land||theme!==day){
      theme=day;
      land=[0,1,2].map(i=>mountains(w*1.32,horizon*.68,day,i));
      trees=(day?['#110e21','#211636','#452447','#653454','#8f4a59','#a65b5d']:
        ['#03061a','#080e25','#101434','#1e2049','#32265b','#51417a']).map((color,i)=>evergreen(color,54+i));
    }
    const dt=lastTime===undefined ? 0 : min(.12,t-lastTime);
    lastTime=t;
    const active=1-smooth((t-lastInput-2.2)/1.3);
    const span=portrait?min(.73*w,.5*h):min(w*.423,h*.95);
    const u=mix(focus/w+.032*sin(t*.78),portrait?.27+.46*targetX:.5+.4*targetX,active);
    const v=mix((portrait?.317:.473)+.036*sin(t*1.14),portrait?.22+targetY*.19:.23+.5*targetY,active);
    const follow=1-Math.exp(-dt*4.4);
    const margin=span*.523;
    bx=mix(bx,max((portrait?0:w*.405)+margin,min(w-margin,w*u)),follow);
    by=mix(by,h*v,follow);
    bank=mix(bank,max(-.41,min(.41,((bx-lastX)/max(.01,dt))/w*1.55))+.07*cos(t*.95),follow);
    lastX=bx;
    const sunX=focus+w*.045*sin(.18*t),sunY=horizon*(.43+.074*cos(t*.29));
    sky(t,day,sunX,sunY);
    for(let i=0;i<land.length;i++){
      const img=land[i];
      const parallax=(focus-bx)*(.025+i*.043)+w*(.021+i*.017)*sin(t*.24+i*.3);
      c.drawImage(img,-.16*w+parallax,horizon-img.height+2);
    }
    lake(t,day,sunX);
    forest(t,day);
    // Rim light under the wings separates them from dark mountain faces.
    glow(c,bx,by,span*.49,day?'#ffb4714d':'#bf9dff4d');
    particles(t,day);
    raptor(c,bx,by,span,t,bank,day);
  }
  function release() {
    controller.abort();
    land=trees=null;
    canvas.width=canvas.height=1;
  }
  return {resize,reset,draw,release};
}
