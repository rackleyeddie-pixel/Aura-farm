/* Render one timeline to H.264/AAC MP4 without a paid service. */
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(dir,'../..');
const input=process.argv[2],output=process.argv[3]||path.join(root,'cinematic-studio/ghosts-last-ride.mp4');
const temp=await mkdtemp(path.join(tmpdir(),'aura-cine-'));
const server=spawn(process.execPath,[path.join(dir,'serve-legacy.mjs')],{stdio:'ignore'});
let browser,encoder;
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:4174/cinematic-studio.html')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const page=await browser.newPage();
 await page.goto('http://127.0.0.1:4174/cinematic-studio.html');await page.waitForFunction(()=>window.studioReady);
 const spec=input?JSON.parse(await readFile(input,'utf8')):null;
 const meta=await page.evaluate(async spec=>{window.renderProject=spec?CinematicEngine.validate(spec):CinematicEngine.clone(CinematicEngine.example);await CinematicEngine.prepareCustom(window.renderProject);window.renderCanvas=document.createElement('canvas');renderCanvas.width=768;renderCanvas.height=432;window.renderContext=renderCanvas.getContext('2d');return {title:renderProject.title,duration:CinematicEngine.total(renderProject),missing:Object.entries(CinematicEngine.art).filter(([,v])=>!v).map(([k])=>k)}},spec);
 if(meta.missing.length)throw Error('Missing artwork: '+meta.missing.join(', '));
 const pcm=await page.evaluate(()=>Array.from(new Uint8Array(CinematicEngine.wav(CinematicEngine.audio(renderProject)))));const wav=path.join(temp,'score.wav');await writeFile(wav,Buffer.from(pcm));
 const fps=24,count=Math.ceil(meta.duration*fps);
 encoder=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-i',wav,'-c:v','libx264','-preset','fast','-crf','29','-pix_fmt','yuv420p','-c:a','aac','-b:a','80k','-movflags','+faststart','-shortest',output],{stdio:['pipe','inherit','inherit']});
 const done=once(encoder,'exit');encoder.stdin.on('error',()=>{});
 for(let i=0;i<count;i+=12){const frames=await page.evaluate(({i,count,fps})=>{let f=[];for(let j=i;j<Math.min(count,i+12);j++){CinematicEngine.frame(renderContext,renderProject,j/fps);f.push(renderCanvas.toDataURL('image/jpeg',.9).split(',')[1])}return f},{i,count,fps});for(const b of frames){if(!encoder.stdin.write(Buffer.from(b,'base64')))await once(encoder.stdin,'drain')}if(i%96===0)console.log('Rendered',i,'/',count)}
 encoder.stdin.end();const [code]=await done;if(code!==0)throw Error('FFmpeg exited '+code);console.log('Finished',output,meta);
}finally{if(browser)await browser.close();if(encoder&&!encoder.killed&&encoder.exitCode===null)encoder.kill();server.kill();await rm(temp,{recursive:true,force:true})}
