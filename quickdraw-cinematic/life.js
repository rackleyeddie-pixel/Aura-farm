/* Original artwork animation and original procedural Western score. No services. */
window.QuickDrawLife = (() => {
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  const mix=(a,b,t)=>a+(b-a)*t;
  const tau=Math.PI*2;
  // Skin the sprite in horizontal strips: feet stay planted; shoulders, head and
  // coat move by different amounts. Comic-style poses use the same foot anchor.
  function pose(ctx,img,id,size,n,still=false,amount=1) {
    const sw=img.naturalWidth/3,sh=img.naturalHeight/2,sx=id%3*sw,sy=Math.floor(id/3)*sh;
    if(still){ctx.drawImage(img,sx,sy,sw,sh,-size/2,-size,size,size);return;}
    const phase=n*.0022+id*1.77, sway=Math.sin(phase*.58)*5.3*amount;
    const breath=Math.sin(phase)*1.8*amount, shift=Math.sin(phase*.33)*2.7*amount;
    const rows=18;
    for(let i=0;i<rows;i++){
      const y=i/rows, y2=(i+1)/rows, influence=Math.pow(1-y,1.7);
      const coat=Math.sin(phase*1.6+y*9)*1.7*amount*Math.sin(y*Math.PI);
      const x=sway*influence+shift*Math.sin(y*Math.PI)+coat;
      const vertical=t=>-size+size*t-breath*Math.sin(t*Math.PI)*(1-t);
      const dy=vertical(y), dh=vertical(y2)-dy;
      ctx.drawImage(img,sx,sy+sh*y,sw,sh/rows,-size/2+x,dy,size,dh+.4);
    }
  }
  function drawProgress(state,n,drawAt,visualAt,winning,shot,still){
    if(still)return winning&&shot?1:0;
    if(state==='draw')return .48*ease((n-drawAt)/160);
    if(winning&&shot)return mix(.48,1,ease((n-visualAt)/170));
    return 0;
  }
  // Atmosphere sits behind fighters, not above the draw signal.
  function ambient(ctx,n,where,still){
    if(still)return;
    ctx.save();
    const night=where===4, evening=where===3;
    // Traveling gusts: ground dust and rolling tumbleweed.
    if(!night){
      let wind=ctx.createLinearGradient(0,0,640,0);
      wind.addColorStop(0,'#eac68c00');wind.addColorStop(.5,'#eac68c12');wind.addColorStop(1,'#eac68c00');
      for(let i=0;i<3;i++){
        let x=((n*.015+i*230)%880)-120, y=286+i*13;
        ctx.fillStyle=wind;ctx.beginPath();ctx.ellipse(x,y,80,4.5,0,0,tau);ctx.fill();
      }
      const t=(n+where*2200)%22000, x=-45+t*.036, y=306+Math.sin(t*.012)*2.7;
      if(x<670){ctx.save();ctx.translate(x,y);ctx.rotate(t*.0025);ctx.lineWidth=.75;ctx.strokeStyle=evening?'#925e3890':'#8b68469e';
        for(let i=0;i<21;i++){const a=i*2.399,r=7+Math.sin(i*7)*4;ctx.beginPath();ctx.moveTo(Math.cos(a+.6)*r,Math.sin(a+.6)*r);ctx.bezierCurveTo(Math.cos(a+1)*17,Math.sin(a+1)*12,Math.cos(a-1)*15,Math.sin(a-1)*13,Math.cos(a)*12,Math.sin(a)*11);ctx.stroke();}ctx.restore();
      }
      // Distant silhouettes flapping; sunset birds have a warmer silhouette.
      const flight=(n*.010+where*83)%760-60;
      for(let i=0;i<4;i++){
        const x=flight-i*18,y=39+i*5+Math.sin(n*.0008+i)*5, flap=Math.sin(n*.013+i*2)*5;
        ctx.strokeStyle=evening?'#261714b0':'#423c3ab8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x-5,y-flap);ctx.quadraticCurveTo(x-2,y-3,x,y);ctx.quadraticCurveTo(x+2,y-3,x+5,y-flap);ctx.stroke();
      }
    }
    if(evening||where===0){
      for(const [x,y,r] of (evening?[[60,66,26],[22,120,29],[325,151,14]]:[[52,131,18],[86,124,13]])){
        const strength=.10+.046*Math.sin(n*.011+x)+.024*Math.sin(n*.029+y);
        const lamp=ctx.createRadialGradient(x,y,1,x,y,r);lamp.addColorStop(0,'rgba(255,171,70,'+strength+')');lamp.addColorStop(1,'#ffad4600');ctx.fillStyle=lamp;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    if(where===2){ // thin drifting smoke over the blacksmith's roof
      for(let i=0;i<5;i++){let p=((n*.00016+i*.2)%1), x=470+p*45,y=80-p*62;
        const r=8+p*13, fog=ctx.createRadialGradient(x,y,0,x,y,r);fog.addColorStop(0,'rgba(189,177,157,'+(.12*(1-p))+')');fog.addColorStop(1,'#c6b8a000');ctx.fillStyle=fog;ctx.fillRect(x-r,y-r,r*2,r*2);}
    }
    if(night){
      for(let i=0;i<5;i++){let x=((n*.010+i*160)%880)-120,y=244+i*14;
        ctx.save();ctx.translate(x,y);ctx.scale(1,.20);ctx.fillStyle=ctx.createRadialGradient(0,0,0,0,0,95);ctx.fillStyle.addColorStop(0,'#9ecaf227');ctx.fillStyle.addColorStop(1,'#9ecaf200');ctx.fillRect(-95,-95,190,190);ctx.restore();
      }
    }
    ctx.restore();
  }
  // An original 8-bar frontier theme, played on synthesized plucked strings and a soft reed.
  function music() {
    let ac=null, master=null, bus=null, timer=null, enabled=true, unlocked=false, step=0, next=0, tense=false;
    const chords=[[45,52,57,60,64],[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62],
      [45,52,57,60,64],[48,55,60,64,67],[40,47,52,56,59],[45,52,57,60,64]];
    const melody=[69,null,72,74,76,null,74,72, 69,null,67,69,64,null,null,null,
      65,69,null,72,74,null,72,69, 67,null,71,74,71,67,null,null,
      69,72,76,null,79,76,74,72, 67,null,72,76,74,null,72,null,
      68,71,76,null,74,71,68,null, 69,null,64,67,69,null,null,null];
    function freq(m){return 440*Math.pow(2,(m-69)/12)}
    function pluck(m,t,d,v){
      const o=ac.createOscillator(), a=ac.createOscillator(), gain=ac.createGain(), filter=ac.createBiquadFilter();
      o.type='triangle';o.frequency.value=freq(m);a.type='sine';a.frequency.value=freq(m)*2.003;
      const g2=ac.createGain();g2.gain.value=.18;
      filter.type='lowpass';filter.frequency.setValueAtTime(2400,t);filter.frequency.exponentialRampToValueAtTime(560,t+d);
      gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(v,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(filter);a.connect(g2);g2.connect(filter);filter.connect(gain);gain.connect(bus);o.start(t);a.start(t);o.stop(t+d+.01);a.stop(t+d+.01);
    }
    function reed(m,t,d,v){
      const o=ac.createOscillator(), vib=ac.createOscillator(), mod=ac.createGain(), g=ac.createGain(), f=ac.createBiquadFilter();
      o.type='triangle';o.frequency.value=freq(m);vib.frequency.value=4.8;mod.gain.value=2.3;vib.connect(mod);mod.connect(o.frequency);
      f.type='lowpass';f.frequency.value=1400;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(f);f.connect(g);g.connect(bus);o.start(t);vib.start(t);o.stop(t+d+.02);vib.stop(t+d+.02);
    }
    function schedule(){
      if(!ac||ac.state!=='running'||!enabled||document.hidden)return;
      if(next<ac.currentTime)next=ac.currentTime+.035;
      while(next<ac.currentTime+.17){let i=step%64, c=chords[Math.floor(i/8)], beat=i%8;
        if(beat===0||beat===4)pluck(c[beat===0?0:1],next,.40,.14);
        if(beat===2||beat===6)for(let j=2;j<c.length;j++)pluck(c[j],next+(j-2)*.027,.39,.039);
        if(beat===1||beat===3||beat===5||beat===7)pluck(c[2+beat%3],next,.27,.024);
        if(melody[i]!=null)reed(melody[i],next,.23,.048);
        next+=.30;step++;
      }
    }
    function volume(){if(master&&ac)master.gain.setTargetAtTime(enabled&&!document.hidden?(tense?.095:.3):0,ac.currentTime,.085)}
    function unlock(){unlocked=true;if(!enabled)return;try{
      if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();master=ac.createGain();master.gain.value=0;bus.connect(master);master.connect(ac.destination);next=ac.currentTime+.06;}
      Promise.resolve(ac.resume()).then(()=>{volume();if(!timer)timer=setInterval(schedule,100);schedule()}).catch(()=>{});
    }catch{}}
    function setEnabled(on){enabled=on;volume();if(on&&unlocked)unlock();if(!on&&timer){clearInterval(timer);timer=null;}}
    function duck(on){if(tense===on)return;tense=on;volume();}
    document.addEventListener('visibilitychange',()=>{volume();if(!document.hidden&&unlocked&&enabled)unlock()});
    window.addEventListener('pagehide',()=>{if(timer)clearInterval(timer);timer=null;if(ac)ac.suspend().catch(()=>{});});
    window.addEventListener('pageshow',()=>{if(unlocked&&enabled)unlock()});
    return {unlock,setEnabled,duck,get enabled(){return enabled},get running(){return !!ac&&ac.state==='running'&&!!timer},get step(){return step}}
  }
  return {pose,drawProgress,ambient,music,clamp,ease};
})();
