import {test,expect} from '@playwright/test';
const url='http://127.0.0.1:4174/quick-draw-cinematic.html';
test('cinematic art, five opponents, gallery and responsive controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await expect(page.locator('#loadNote')).toContainText('ready');
 await expect.poll(()=>page.evaluate(()=>[sprites,backgrounds,endingArt,lineup,actionSprites].every(im=>im.complete&&im.naturalWidth>0))).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect(page.locator('#foe option')).toHaveCount(5);
 for(let i=0;i<5;i++){await page.locator('#foe').selectOption(String(i));await expect(page.locator('#poster')).toContainText(['Dusty Dan','Billy the Quick','Six-Shooter Sam','Black Jack','Ghost of Deadwood'][i])}
 await page.locator('#gallery').click();await expect(page.locator('#gallery')).toHaveText('Return to duel');await page.locator('#gallery').click();await expect(page.locator('#gallery')).toHaveText('Cast gallery');
 expect(errors).toEqual([]);
});
test('early fire loses a round and ready fire wins a round',async({page})=>{
 await page.goto(url);await expect(page.locator('#loadNote')).toContainText('ready');
 await page.locator('#diff').selectOption('junior');await page.locator('#start').click();
 await expect(page.locator('#notice')).toContainText('WAIT FOR IT',{timeout:5000});await page.locator('#fire').click();
 await expect(page.locator('#notice')).toContainText('FALSE START');
 expect(await page.evaluate(()=>o)).toBe(1);
 // On cue, tap/click the real button. Wait for the visual green state before triggering.
 await page.evaluate(()=>new Promise(resolve=>{function tick(){if(document.getElementById('fire').dataset.ready==='true'){document.getElementById('fire').dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true}));resolve()}else requestAnimationFrame(tick)}tick()}));
 await expect(page.locator('#notice')).toContainText('ROUND WON');
 expect(await page.evaluate(()=>[p,o])).toEqual([1,1]);
 expect(await page.evaluate(()=>!!localStorage.getItem('auraQuickDrawCinematicPreview')&&!localStorage.getItem('auraQuickDrawStandalone'))).toBe(true);
});
test('ghost ending preview plays without changing arcade XP',async({page})=>{
 await page.goto(url);await expect(page.locator('#loadNote')).toContainText('ready');
 await page.locator('#test').click();
 await expect(page.locator('#poster')).toContainText('Ghost of Deadwood');
 expect(await page.evaluate(()=>({idx,mode,state}))).toEqual({idx:4,mode:'test',state:'intro'});
 // Set completed-match state in isolated test to exercise the ending without relying on reflex times.
 await page.evaluate(()=>{clear();p=2;last=200;finish(true,false)});
 await expect(page.locator('#notice')).toContainText('RIDING INTO LEGEND',{timeout:6500});
 await page.evaluate(()=>movieAt=performance.now()-15100);
 await expect(page.locator('#notice')).toHaveText('LEGEND OF DEADWOOD');
 await expect(page.locator('#replay')).toBeVisible();expect(await page.evaluate(()=>state)).toBe('ending');
});
test('arcade keeps original quick draw and adds a separate cinematic link',async({page})=>{
 await page.goto('http://127.0.0.1:4174/arcade.html');
 await expect(page.locator('a[href="./aura-quick-draw.html"]')).toBeVisible();
 await expect(page.getByRole('link',{name:'Try Cinematic preview'})).toBeVisible();
});
test('living frontier moves, draws through poses, and offers independent music control',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
 await expect(page.locator('#loadNote')).toContainText('ready');
 expect(await page.evaluate(()=>midSprites.complete&&midSprites.naturalWidth>0)).toBe(true);
 const before=await page.locator('#scene').evaluate(c=>c.toDataURL());
 await page.waitForTimeout(450);
 expect(await page.locator('#scene').evaluate(c=>c.toDataURL())).not.toBe(before);
 await page.locator('#music').click();await expect(page.locator('#music')).toHaveText('Music OFF');
 expect(await page.evaluate(()=>scoreMusic.enabled)).toBe(false);
 await page.locator('#music').click();await expect(page.locator('#music')).toHaveText('Music ON');
 await expect.poll(()=>page.evaluate(()=>scoreMusic.running&&scoreMusic.step>0),{timeout:5000}).toBe(true);
 await page.locator('#sound').click();await expect(page.locator('#sound')).toHaveText('Sound OFF');
 expect(await page.evaluate(()=>scoreMusic.enabled&&!sound)).toBe(true);
 const poses=await page.evaluate(()=>{let t=performance.now();drawAt=t;state='draw';let a=[armMotion(t,false,false),armMotion(t+80,false,false),armMotion(t+200,false,false)];state='result';visualAt=t+200;shotProgress=.48;a.push(armMotion(t+290,true,true),armMotion(t+400,true,true),armMotion(t+1900,true,true));state='idle';return a});
 expect(poses[0]).toBe(0);expect(poses[1]).toBeGreaterThan(0);expect(poses[2]).toBeCloseTo(.48);expect(poses[3]).toBeGreaterThan(.48);expect(poses[4]).toBe(1);expect(poses[5]).toBe(0);
 expect(errors).toEqual([]);
});
