import {test, expect} from '@playwright/test';
const legacy='http://127.0.0.1:4174/';
test('Final Showdown difficulty and combo readout reset on fight',async({page})=>{
 await page.goto(legacy+'aura-final-showdown.html');
 await page.locator('#difficulty').selectOption('rookie');
 await page.locator('#start').click();
 expect(await page.evaluate(()=>difficulty)).toBe('rookie');
 await expect(page.locator('#combo')).toHaveText('Combo: 0 · Best: 0');
 await page.evaluate(()=>{p.x=300;e.x=320;hit(p,e,'punch');p.cd=0;hit(p,e,'kick')});
 await expect(page.locator('#combo')).toHaveText('Combo: 2 · Best: 2');
});
test('Street Ball quick match uses chosen target and difficulty',async({page})=>{
 await page.goto(legacy+'street-ball-v05.html');
 await page.locator('#match-length').selectOption('7');
 await page.locator('#difficulty').selectOption('rookie');
 await page.locator('#new').click();
 await expect(page.locator('#match-rules')).toContainText('First to 7');
 expect(await page.evaluate(()=>[matchTarget,skill])).toEqual([7,'rookie']);
 await page.evaluate(()=>{score[0]=6;shot={i:0,x:700,y:150,tx:735,ty:155,t:.999,good:true,pts:2};owner=-1;});
 await expect(page.locator('#champion')).toBeVisible();
 await expect(page.locator('#champScore')).toContainText('8');
});
test('Fourth and Glory rookie coach and timing',async({page})=>{
 await page.goto(legacy+'fourth-glory-v02.html');
 await page.locator('#difficulty').selectOption('rookie');
 await page.locator('#reset').click();
 await expect(page.locator('#coach')).toContainText('Coach: aim');
 await expect(page.locator('#difficulty')).toHaveValue('rookie');
 await expect(page.locator('#kick')).toBeEnabled({timeout:12000});
 await page.locator('#kick').click();
 await expect(page.locator('#msg')).toContainText('Lock your accuracy');
});
test('Buck Fever resumes a saved campaign checkpoint',async({page})=>{
 await page.goto(legacy+'buck-fever-season-one-rc4.html');
 await page.evaluate(()=>localStorage.setItem('auraBuckCheckpoint',JSON.stringify({i:2,total:1500})));
 await page.reload();
 await expect(page.locator('#go')).toHaveText('RESUME LEVEL 3');
 await page.locator('#go').click();
 await expect(page.locator('#game')).toBeVisible();
 expect(await page.evaluate(()=>[i,total])).toEqual([2,1500]);
});
test('Reel Legends quick bites shorten waiting period',async({page})=>{
 await page.goto(legacy+'reel-legends-v11.html');
 await page.locator('#pace').selectOption('quick');
 await page.locator('#act').click();
 await expect(page.locator('#act')).toHaveText('HOOK!',{timeout:3000});
 expect(await page.evaluate(()=>wait)).toBeLessThanOrEqual(950);
 await page.locator('#act').click();
 expect(await page.evaluate(()=>mode)).toBe('fight');
});
