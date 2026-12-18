(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.id = 'winter';
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const random = Math.random, tau = Math.PI*2;
  let w,h,small,flakes,frame,last,mode,elapsed=0;
  function resize(){
    w=innerWidth; h=innerHeight; small=w<760;
    const scale=Math.min(devicePixelRatio || 1,1.5);
    canvas.width=w*scale; canvas.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    flakes=Array.from({length:small?32:Math.min(120,Math.ceil(w*h/12000))},(_,i)=>({
      x:random()*w,y:random()*h,z:random(),phase:random()*tau,gold:i%8===0
    }));
  }
  function fireworks(t){
    if(t>=5) return;
    for(const [x,y,start] of [[.22,.28,0],[.77,.22,.85],[.48,.37,1.75],[.72,.32,2.9]]){
      const age=(t-start)/2;
      if(age<0 || age>=1) continue;
      ctx.globalAlpha=.92*(1-age*age);
      ctx.lineWidth=1.6;
      for(let i=0;i<(small?30:54);i++){
        const a=i*2.4, r=Math.min(w*.2,h*.19)*(1-.12*(i%4));
        const dx=r*Math.cos(a),dy=r*Math.sin(a);
        ctx.strokeStyle=i%3?'#c79031':'#ffe098';
        ctx.beginPath();
        for(const u of [Math.max(0,age-.065),age]){
          const d=1-(1-u)**3;
          ctx.lineTo(w*x+dx*d,h*y+dy*d+55*u*u);
        }
        ctx.stroke();
      }
    }
  }
  function draw(now){
    frame=requestAnimationFrame(draw);
    if(now-last<30) return;
    const dt=Math.min(.1,(now-last)/1000);
    last=now; elapsed+=dt;
    ctx.clearRect(0,0,w,h);
    for(const f of flakes){
      const wave=Math.sin(elapsed*1.4+f.phase);
      f.x=(f.x+dt*(9+wave*13+12*Math.sin(elapsed*.5))+w+12)%(w+12);
      f.y=(f.y+dt*(19+f.z*43))%(h+12);
      const x=f.x-6,y=f.y-6,r=1+f.z*2;
      ctx.beginPath();
      if(mode!=='snow' && f.gold){
        ctx.globalAlpha=.48+.36*wave;
        ctx.fillStyle='#c79437';
        for(let j=0;j<8;j++){
          const a=j*tau/8, length=r*(j%2?.43:1.85);
          ctx.lineTo(x+length*Math.cos(a),y+length*Math.sin(a));
        }
      }else{
        ctx.globalAlpha=.44+.38*f.z;
        ctx.fillStyle='#fff';
        ctx.arc(x,y,r,0,tau);
        ctx.strokeStyle='rgba(99,120,139,.34)';
        ctx.lineWidth=.85;
        ctx.stroke();
      }
      ctx.fill();
    }
    if(mode==='celebration') fireworks(elapsed);
  }
  function sync(){
    const date=new Date(), day=(date.getMonth()+1)*100+date.getDate();
    const next=day===1231||day===101?'celebration':day>=1225?'gold':day>=1215||day<=115?'snow':'';
    if(next!==mode){mode=next;elapsed=0;canvas.dataset.mode=mode;}
    if(!mode || motion.matches || document.hidden || document.querySelector('dialog[open]')){
      cancelAnimationFrame(frame); canvas.remove(); return;
    }
    if(canvas.isConnected) return;
    document.body.append(canvas);
    resize(); last=performance.now(); frame=requestAnimationFrame(draw);
  }
  const observer=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributeFilter:['open']}));
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  addEventListener('resize',()=>{if(canvas.isConnected)resize()});
  setInterval(sync,15000);
  sync();
})();
