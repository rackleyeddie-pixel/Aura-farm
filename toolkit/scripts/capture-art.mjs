import { chromium } from 'playwright';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
const p=await browser.newPage({viewport:{width:800,height:800}});
const base='http://127.0.0.1:4174/';
for(const [id,file,sel] of [['showdown','aura-final-showdown.html','#c'],['street','street-ball-v05.html','#c'],['glory','fourth-glory-v02.html','#field'],['buck','buck-fever-season-one-rc4.html','#game'],['reel','reel-legends-v11.html','#scene'],['quick','aura-quick-draw.html','#scene'],['blood','buck-fever-2-v05.html','#c']]){
 try{await p.goto(base+file);if(id==='buck'){await p.locator('#go').click();await p.waitForTimeout(600)}else await p.waitForTimeout(350);let target=id==='buck'?p.frameLocator('#game').locator('canvas').first():p.locator(sel);await target.screenshot({path:'../arcade-art/'+id+'.jpg',type:'jpeg',quality:62,timeout:5000});console.log(id,'captured')}catch(e){console.error(id,e.message)}
}
await browser.close();
