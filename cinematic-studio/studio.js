(() => {
 const E=window.CinematicEngine,$=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');
 const key='auraCinematicStudioV1';let project=E.clone(E.example),selected=0,t=0,playing=false,ready=false,exporting=false,anchor=0,raf=0,audioContext=null,source=null,streamDestination=null,lastShot=-1;
 try{let p=localStorage.getItem(key);if(p)project=E.validate(JSON.parse(p))}catch{}
 const timeFmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function status(msg){$('save-state').textContent=msg}
 function save(){try{localStorage.setItem(key,JSON.stringify(project));status('Saved on device')}catch{status('Storage full — use Save project')}}
 function download(blob,name){let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 const safeName=()=>project.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'aura-film';
 function shotStart(i){return project.shots.slice(0,i).reduce((n,s)=>n+s.duration,0)}
 function audioStop(){if(source){try{source.stop()}catch{}source.disconnect();source=null}}
 function audioStart(offset,dest=null){
   audioStop();if(!project.music)return;
   try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume().catch(()=>{});const pcm=E.audio(project),buf=audioContext.createBuffer(1,pcm.length,32000);buf.copyToChannel(pcm,0);source=audioContext.createBufferSource();source.buffer=buf;source.connect(dest||audioContext.destination);source.start(0,Math.min(offset,buf.duration-.01));}catch{}
 }
 function frame(){if(!ready)return;E.frame(g,project,t);$('scrub').value=t;$('clock').value=timeFmt(t)+' / '+timeFmt(E.total(project));}
 function pause(){playing=false;cancelAnimationFrame(raf);audioStop();$('play').textContent='▶ Play';$('play').setAttribute('aria-label','Play film')}
 function seek(x){t=E.clamp?E.clamp(x,0,E.total(project)):Math.min(Math.max(x,0),E.total(project));frame()}
 function tick(now){if(!playing)return;t=Math.min(E.total(project),(now-anchor)/1000);frame();let i=E.at(project,t).index;if(i!==lastShot){lastShot=i;highlight(i)}if(t>=E.total(project)){pause();return}raf=requestAnimationFrame(tick)}
 function play(){if(!ready||exporting)return;if(playing){pause();return}if(t>=E.total(project)-.03)t=0;playing=true;lastShot=-1;anchor=performance.now()-t*1000;audioStart(t);$('play').textContent='Ⅱ Pause';$('play').setAttribute('aria-label','Pause film');raf=requestAnimationFrame(tick)}
 function highlight(i){for(const [k,b] of [...$('shots').children].entries())b.classList.toggle('active',k===i)}
 function thumbnail(s){if(s.image&&s.scene==='custom')return s.image;if(s.scene==='ride'||s.scene==='bartender')return './quickdraw-cinematic/ending.webp';return null}
 function inspector(){const s=project.shots[selected];$('shot-number').textContent=(selected+1)+' / '+project.shots.length;$('shot-name').value=s.name;$('scene').value=s.scene;$('duration').value=s.duration;$('camera').value=s.camera;$('caption').value=s.caption;$('custom-label').hidden=s.scene!=='custom';$('earlier').disabled=selected===0;$('later').disabled=selected===project.shots.length-1;$('delete').disabled=project.shots.length===1;$('duplicate').disabled=project.shots.length>=20||E.total(project)+s.duration>90;$('add').disabled=project.shots.length>=20||E.total(project)+4>90}
 function timeline(){const list=$('shots');list.replaceChildren();project.shots.forEach((s,i)=>{let b=document.createElement('button');b.className='shot'+(i===selected?' active':'');b.type='button';b.setAttribute('aria-label','Select shot '+(i+1)+': '+s.name);let img=thumbnail(s);if(img){let im=document.createElement('img');im.src=img;im.alt='';b.append(im)}else{let th=document.createElement('div');th.className='thumb';th.style.backgroundImage=s.scene==='ghost'||s.scene==='horse'?'linear-gradient(#101b3660,#101b3660),url(./quickdraw-cinematic/worlds.webp)':'url(./quickdraw-cinematic/worlds.webp)';th.style.backgroundSize='200% 300%';th.style.backgroundPosition=s.scene==='ghost'||s.scene==='horse'?'0% 100%':'100% 100%';b.append(th)}for(let [c,v] of [['name',s.name],['time',String(i+1).padStart(2,'0')+' · '+s.duration.toFixed(1)+'s · '+E.cameras[s.camera]]]){let d=document.createElement('div');d.className=c;d.textContent=v;b.append(d)}b.onclick=()=>{pause();selected=i;seek(shotStart(i)+Math.min(.45,s.duration/2));inspector();highlight(i)};list.append(b)});$('count').textContent=project.shots.length+' shots · '+E.total(project).toFixed(1)+'s'}
 function refresh(){selected=Math.max(0,Math.min(selected,project.shots.length-1));$('title').value=project.title;$('music').textContent='Music '+(project.music?'ON':'OFF');$('music').setAttribute('aria-pressed',String(project.music));$('scrub').max=E.total(project);timeline();inspector();frame()}
 function mutate(fn){if(exporting)return;pause();fn();refresh();save()}
 function replace(p){pause();project=E.validate(p);selected=0;t=.35;E.prepareCustom(project).then(()=>{refresh();save()})}
 for(const [id,obj] of [['scene',E.sceneTypes],['camera',E.cameras]])for(const [value,label] of Object.entries(obj))$(id).add(new Option(label,value));
 $('shot-form').onsubmit=e=>e.preventDefault();$('play').onclick=play;$('rewind').onclick=()=>{pause();seek(0)};$('scrub').oninput=e=>{pause();seek(+e.target.value);let i=E.at(project,t).index;if(i!==selected){selected=i;inspector();highlight(i)}};
 $('title').onchange=e=>mutate(()=>project.title=e.target.value.trim()||'Untitled film');
 $('music').onclick=()=>mutate(()=>project.music=!project.music);
 for(const [id,field] of [['shot-name','name'],['scene','scene'],['camera','camera'],['caption','caption']])$(id).onchange=e=>mutate(()=>{project.shots[selected][field]=e.target.value|| (field==='name'?'Untitled shot':'');seek(shotStart(selected)+.45)});
 $('duration').onchange=e=>mutate(()=>{let s=project.shots[selected],max=Math.min(15,90-E.total(project)+s.duration);s.duration=Math.max(1,Math.min(max,Number(e.target.value)||4));t=shotStart(selected)+.2});
 $('art-file').onchange=async e=>{let file=e.target.files[0];if(!file)return;if(file.size>2000000){status('Choose an image below 2 MB');return}let i=selected;let image=await new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});if(!/^data:image\/(png|jpeg|webp);base64,/.test(image)){status('Choose PNG, JPEG or WebP');return}project.shots[i].image=image;await E.prepareCustom(project);refresh();save()};
 $('add').onclick=()=>mutate(()=>{project.shots.push(E.newShot());selected=project.shots.length-1;t=shotStart(selected)+.3});
 $('duplicate').onclick=()=>mutate(()=>{let q={...project.shots[selected],id:E.newShot().id,name:project.shots[selected].name+' copy'};project.shots.splice(selected+1,0,q);selected++;t=shotStart(selected)+.3});
 function move(delta){mutate(()=>{let j=selected+delta;if(j<0||j>=project.shots.length)return;[project.shots[j],project.shots[selected]]=[project.shots[selected],project.shots[j]];selected=j;t=shotStart(selected)+.3})}
 $('earlier').onclick=()=>move(-1);$('later').onclick=()=>move(1);$('delete').onclick=()=>mutate(()=>{if(project.shots.length>1)project.shots.splice(selected,1);selected=Math.min(selected,project.shots.length-1);t=shotStart(selected)+.3});
 $('new-project').onclick=()=>{if(confirm('Start a new film? Save the current project first if you want to keep it.'))replace({title:'Untitled film',music:true,shots:[{...E.newShot(),scene:'custom',name:'Opening shot'}]})};
 $('example').onclick=()=>{if(confirm('Load the Quick Draw example? This replaces the current editor project.'))replace(E.example)};
 $('save').onclick=()=>download(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}),safeName()+'.json');
 $('import').onclick=()=>$('import-file').click();$('import-file').onchange=async e=>{try{const file=e.target.files[0];if(file){if(file.size>12000000)throw Error('Project file is too large.');replace(JSON.parse(await file.text()))}}catch(err){status('Import failed: '+err.message)}e.target.value=''};
 function lock(on){exporting=on;for(const el of document.querySelectorAll('button,input,select,textarea'))el.disabled=on; if(!on){$('play').disabled=!ready;$('export').disabled=!ready;refresh()}}
 $('export').onclick=async()=>{
  if(!ready||exporting)return;if(typeof MediaRecorder==='undefined'||!canvas.captureStream){$('export-status').textContent='This browser cannot record the preview. Save the project JSON or use the rendered example.';return}
  pause();let recorder,media,video,started=0,parts=[];
  try{
   let mime=['video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));if(!mime)throw Error('No supported movie format');
   lock(true);$('export-status').textContent='Rendering movie in real time — keep this tab open.';
   t=0;frame();video=canvas.captureStream(24);media=new MediaStream(video.getVideoTracks());
   if(project.music){audioContext??=new(window.AudioContext||window.webkitAudioContext)();await audioContext.resume();streamDestination=audioContext.createMediaStreamDestination();for(const track of streamDestination.stream.getAudioTracks())media.addTrack(track)}
   recorder=new MediaRecorder(media,{mimeType:mime,videoBitsPerSecond:2500000});recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};const completed=new Promise((res,rej)=>{recorder.onstop=res;recorder.onerror=e=>rej(e.error||Error('Recording failed'))});
   recorder.start();started=performance.now();if(project.music)audioStart(0,streamDestination);
   await new Promise(resolve=>{function rec(now){t=Math.min(E.total(project),(now-started)/1000);frame();$('export-status').textContent='Rendering '+Math.floor(t/E.total(project)*100)+'% — keep this tab active';if(t<E.total(project))requestAnimationFrame(rec);else resolve()}requestAnimationFrame(rec)});
   recorder.stop();await completed;const blob=new Blob(parts,{type:recorder.mimeType});if(!blob.size)throw Error('Empty recording');download(blob,safeName()+(recorder.mimeType.includes('mp4')?'.mp4':'.webm'));$('export-status').textContent='Movie exported.';
  }catch(err){$('export-status').textContent='Export unavailable: '+err.message+'. Save the project JSON instead.'}finally{audioStop();if(media)media.getTracks().forEach(x=>x.stop());if(video)video.getTracks().forEach(x=>x.stop());lock(false)}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
 E.prepare().then(async missing=>{await E.prepareCustom(project);ready=true;t=.3;$('play').disabled=false;$('export').disabled=false;refresh();status(missing.length?'Some artwork unavailable: '+missing.join(', '):'Artwork ready · saved locally');window.studioReady=true}).catch(e=>status('Loading failed: '+e.message));
 window.studio={get project(){return project},seek,frame,get ready(){return ready}};
})();
