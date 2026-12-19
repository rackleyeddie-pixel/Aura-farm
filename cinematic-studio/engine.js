/* Aura Farm Cinematic Studio: deterministic scene and sound renderer.
   The same timeline drives editor preview, browser export and offline MP4. */
window.CinematicEngine = (() => {
  const W=960,H=540,TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
  const sources={worlds:'../quickdraw-cinematic/worlds.webp',cast:'../quickdraw-cinematic/characters.webp',action:'../quickdraw-cinematic/action.webp',ending:'../quickdraw-cinematic/ending.webp',horse:'horse-atlas.webp'};
  const sceneTypes={ghost:'Ghost dissolves',horse:'Spectral horse arrives',ride:'Ride into sunset',bartender:'The unpaid tab',sunset:'Sunset landscape',custom:'Custom image'};
  const cameras={'push':'Slow push in','pull':'Slow pull back','pan':'Sideways tracking','still':'Locked camera'};
  const example={version:1,title:'Quick Draw · Ghost’s Last Ride',music:true,shots:[
    {id:'a',name:'The final reckoning',scene:'ghost',duration:4,camera:'push',caption:'GHOST: “Well… reckon she’s your problem now.”'},
    {id:'b',name:'A new rider',scene:'horse',duration:4,camera:'pan',caption:'A familiar horse steps out of the mist.'},
    {id:'c',name:'Into the sunset',scene:'ride',duration:5,camera:'pull',caption:'BOE: “Time to head home.”'},
    {id:'d',name:'One last problem',scene:'bartender',duration:3,camera:'push',caption:'BARTENDER: “HEY! YOU FORGOT TO PAY YOUR TAB!”'},
    {id:'e',name:'The legend lives on',scene:'sunset',duration:2,camera:'still',caption:'LEGEND OF DEADWOOD'}
  ]};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const total=p=>p.shots.reduce((a,s)=>a+s.duration,0);
  const newShot=()=>({id:globalThis.crypto?.randomUUID?.()||String(Date.now()+Math.random()),name:'New shot',scene:'sunset',duration:4,camera:'push',caption:''});
  function validate(p){
    if(!p||!Array.isArray(p.shots)||p.shots.length<1||p.shots.length>20)throw Error('Use a project with 1–20 shots.');
    const shots=p.shots.map((s,i)=>{
      const scene=Object.hasOwn(sceneTypes,s.scene)?s.scene:'sunset';
      const image=typeof s.image==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.image)&&s.image.length<2800000?s.image:undefined;
      return {id:'shot-'+i+'-'+Math.random().toString(36).slice(2,7),name:String(s.name||'Shot '+(i+1)).slice(0,70),scene,duration:clamp(Number(s.duration)||4,1,15),camera:Object.hasOwn(cameras,s.camera)?s.camera:'still',caption:String(s.caption||'').slice(0,170),...(image?{image}: {})};
    });
    if(shots.reduce((a,s)=>a+s.duration,0)>90)throw Error('Projects must be 90 seconds or shorter.');
    return {version:1,title:String(p.title||'Untitled film').slice(0,100),music:p.music!==false,shots};
  }
  function at(p,t){let start=0;for(let i=0;i<p.shots.length;i++){let s=p.shots[i];if(t<start+s.duration||i===p.shots.length-1)return {shot:s,index:i,start,local:clamp(t-start,0,s.duration)};start+=s.duration}}
  const art={};const custom=new Map();
  function image(src){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src})}
  async function load(){await Promise.all(Object.entries(sources).map(async ([k,v])=>art[k]=await image(new URL(v,document.currentScript?.src||new URL('cinematic-studio/engine.js',document.baseURI)).href)));return art}
  // Resolve file paths relative to this JS file even after initial execution.
  const base=new URL('.',document.currentScript.src);async function prepare(){await Promise.all(Object.entries(sources).map(async ([k,v])=>art[k]=await image(new URL(v,base).href)));return Object.keys(art).filter(k=>!art[k])}
  async function prepareCustom(p){for(const sh of p.shots)if(sh.image&&!custom.has(sh.image))custom.set(sh.image,await image(sh.image))}
  function cover(g,im,sx,sy,sw,sh,x=0,y=0,w=W,h=H){
    if(!im){g.fillStyle='#141d24';g.fillRect(x,y,w,h);return}
    const r=w/h;if(sw/sh>r){const k=sh*r;sx+=(sw-k)/2;sw=k}else{const k=sw/r;sy+=(sh-k)/2;sh=k}
    g.drawImage(im,sx,sy,sw,sh,x,y,w,h);
  }
  function background(g,id){const im=art.worlds;if(!im){cover(g,null,0,0,1,1);return}let sw=im.width/2,sh=im.height/3;cover(g,im,(id%2)*sw+3,Math.floor(id/2)*sh+3,sw-6,sh-6)}
  function full(g,im){cover(g,im,0,0,im?.width||1,im?.height||1)}
  function character(g,id,x,foot,h,t,alpha=1,tilt=0){const im=art.cast;if(!im||alpha<=0)return;const sw=im.width/3,sh=im.height/2;
    g.save();g.translate(x,foot);g.globalAlpha=alpha;g.rotate(tilt+Math.sin(t*2+id)*.006);g.scale(id===5?-1:1,1+Math.sin(t*2+id)*.005);
    g.drawImage(im,(id%3)*sw,Math.floor(id/3)*sh,sw,sh,-h/2,-h,h,h);g.restore();
  }
  function horse(g,id,x,foot,h,t,alpha=1){
    const im=art.horse;if(!im){full(g,art.ending);return}let sw=im.width/2,sh=im.height;
    g.save();g.translate(x,foot);g.globalAlpha=alpha;g.rotate(Math.sin(t*3)*.012);
    const w=h*sw/sh;g.drawImage(im,id*sw,0,sw,sh,-w/2,-h+Math.sin(t*5)*3,w,h);g.restore();
  }
  function haze(g,t,night=true){
    g.save();for(let i=0;i<7;i++){let x=((t*24+i*181)%1300)-170,y=380+i*19;
      g.save();g.translate(x,y);g.scale(1,.17);let r=g.createRadialGradient(0,0,0,0,0,150);r.addColorStop(0,night?'#9fd0ff2c':'#f9b87826');r.addColorStop(1,'#00000000');g.fillStyle=r;g.fillRect(-150,-150,300,300);g.restore()}
    for(let i=0;i<28;i++){let x=(i*139+t*17)%W,y=360+Math.sin(i*23+t*.8)*125;g.fillStyle=night?'#b5e9ff45':'#ffd3a74b';g.beginPath();g.arc(x,y,1+i%3*.45,0,TAU);g.fill()}
    g.restore();
  }
  function spectral(g,x,y,t,energy){
    g.save();g.globalCompositeOperation='screen';
    for(let i=0;i<44;i++){let a=i*2.399+t*.7,r=18+(i%13)*5+t*27,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.7-t*32;g.globalAlpha=clamp(energy*(.35+.35*Math.sin(a*3)));g.fillStyle='#a9e8ff';g.beginPath();g.arc(xx,yy,1+(i%4)*.55,0,TAU);g.fill()}
    g.restore();
  }
  function shadow(g,x,y,r){g.save();g.translate(x,y);g.scale(1,.20);let grad=g.createRadialGradient(0,0,4,0,0,r);grad.addColorStop(0,'#0009');grad.addColorStop(1,'#0000');g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r);g.restore()}
  function caption(g,s,local,d){
    if(!s)return;g.save();g.font='600 24px system-ui';g.textAlign='center';
    const words=s.split(/\s+/),lines=[];let line='';for(const word of words){const next=line?line+' '+word:word;if(g.measureText(next).width>W-110&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);
    g.globalAlpha=clamp(Math.min(local/.18,(d-local)/.15));const bh=lines.length*32+14,by=H-58-bh/2;
    g.fillStyle='#100f12cf';g.fillRect(35,by,W-70,bh);g.fillStyle='#fff3d9';g.shadowColor='#000';g.shadowBlur=4;lines.forEach((l,i)=>g.fillText(l,W/2,by+27+i*32));g.restore()
  }
  function frame(g,p,time){
    const {shot:s,local:t}=at(p,clamp(time,0,total(p)));const u=clamp(t/s.duration),z=smooth(u);
    g.save();g.setTransform(g.canvas.width/W,0,0,g.canvas.height/H,0,0);g.fillStyle='#111';g.fillRect(0,0,W,H);
    g.save();let scale=s.camera==='push'?1.02+.14*z:s.camera==='pull'?1.17-.15*z:s.camera==='pan'?1.14:1.015;
    let pan=s.camera==='pan'?lerp(-W*.045,W*.045,z):0;g.translate(W/2+pan,H/2);g.scale(scale,scale);g.translate(-W/2,-H/2);
    if(s.scene==='ghost'){
      background(g,4);shadow(g,250,500,85);character(g,5,250,500,405,t);const a=1-smooth((u-.17)/.75);shadow(g,694,500,80);character(g,4,694,500,400,t,a,-u*.06);spectral(g,700,320,t,1-a);haze(g,t);
    }else if(s.scene==='horse'){
      background(g,4);shadow(g,220,505,78);character(g,5,220,505,390,t);let x=lerp(935,695,smooth(u));shadow(g,x,503,130);horse(g,0,x,505,425,t,smooth(u*3));spectral(g,x,340,t,.8);haze(g,t);
    }else if(s.scene==='ride'){
      background(g,5);let x=lerp(380,635,z),h=lerp(460,270,z),foot=lerp(544,417,z);shadow(g,x,foot,100);horse(g,1,x,foot,h,t);haze(g,t,false);spectral(g,x,foot-90,t,.45);
    }else if(s.scene==='bartender'){full(g,art.ending);haze(g,t,false)}
    else if(s.scene==='sunset'){background(g,5);haze(g,t,false);g.fillStyle='#20130b48';g.fillRect(0,0,W,H);g.fillStyle='#ffe0a4';g.textAlign='center';g.font='bold 53px Georgia';g.shadowBlur=12;g.shadowColor='#1b100b';g.fillText(p.title.startsWith('Quick Draw')?'QUICK DRAW':p.title.slice(0,34),W/2,230);g.font='600 19px system-ui';g.fillText(p.title.startsWith('Quick Draw')?'THE LEGEND CONTINUES':'AURA FARM CINEMATICS',W/2,265)}
    else{full(g,custom.get(s.image)||art.ending)}
    g.restore();
    const vignette=g.createRadialGradient(W/2,H/2,H*.20,W/2,H/2,W*.59);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#030208a0');g.fillStyle=vignette;g.fillRect(0,0,W,H);
    g.fillStyle='#09090a';g.fillRect(0,0,W,22);g.fillRect(0,H-22,W,22);
    caption(g,s.caption,t,s.duration);
    // Short fade avoids jarring cuts without delaying the shot.
    const fade=1-clamp(Math.min(t/.22,(s.duration-t)/.22));if(fade>0){g.fillStyle='rgba(7,8,10,'+fade+')';g.fillRect(0,0,W,H)}
    g.restore()
  }
  // Original original-score PCM; a sparse desert motif, low strings, plucked guitar.
  function audio(p,rate=32000){
    const d=total(p),n=Math.ceil(d*rate),out=new Float32Array(n);if(!p.music)return out;
    const freq=m=>440*2**((m-69)/12), chords=[[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62],[45,52,57,60,64]];
    const melody=[69,72,74,76,74,72,69,null,65,69,72,74,72,69,64,null,67,71,74,76,74,71,67,null,69,72,76,79,76,72,69,null];
    function voice(m,start,length,vol,type){
      const f=freq(m),a=Math.floor(start*rate),b=Math.min(n,a+Math.floor(length*rate));
      for(let i=a;i<b;i++){let t=(i-a)/rate,env=type==='pluck'?Math.min(t/.008,1)*Math.exp(-t*5):Math.min(t/.09,1,(length-t)/.18)*.75;let phase=TAU*f*t;
        const wave=type==='pluck'?Math.sin(phase)+.36*Math.sin(phase*2.003)*Math.exp(-t*5)+.13*Math.sin(phase*3)*Math.exp(-t*10):Math.sin(phase+.9*Math.sin(TAU*4.5*t))+.15*Math.sin(phase*2);out[i]+=wave*env*vol;}
    }
    const beat=.44;for(let step=0;step*beat<d;step++){let c=chords[Math.floor(step/8)%4],b=step%8,t=step*beat;
      if(b===0||b===4)voice(c[b===0?0:1],t,.83,.14,'pluck');
      if(b===2||b===6)for(let j=2;j<c.length;j++)voice(c[j],t+(j-2)*.04,.72,.035,'pluck');
      if(melody[step%32]!=null)voice(melody[step%32],t,.55,.085,'reed');
    }
    for(let i=0;i<n;i++){const t=i/rate;out[i]=Math.tanh(out[i]*1.4)*Math.min(1,t/.25,(d-t)/.6)}
    return out
  }
  function wav(samples,rate=32000){let buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);const s=(p,str)=>{for(let i=0;i<str.length;i++)v.setUint8(p+i,str.charCodeAt(i))};s(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,samples.length*2,true);samples.forEach((x,i)=>v.setInt16(44+2*i,Math.round(clamp(x,-1,1)*32767),true));return buf}
  return {W,H,example,clone,validate,newShot,sceneTypes,cameras,total,at,prepare,prepareCustom,frame,audio,wav,art};
})();
