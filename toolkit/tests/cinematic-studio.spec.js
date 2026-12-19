import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:4174';
test('studio loads original artwork, timeline, and moving canvas without horizontal overflow',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/cinematic-studio.html');await page.waitForFunction(()=>window.studioReady);
 expect(await page.evaluate(()=>Object.values(CinematicEngine.art).every(Boolean))).toBe(true);
 await expect(page.locator('#shots button')).toHaveCount(5);await expect(page.locator('#count')).toContainText('18.0s');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const a=await page.locator('#screen').evaluate(c=>c.toDataURL());
 await page.locator('#play').click();await page.waitForTimeout(700);
 expect(await page.locator('#screen').evaluate(c=>c.toDataURL())).not.toBe(a);
 await page.locator('#play').click();await expect(page.locator('#play')).toContainText('Play');
 expect(errors).toEqual([]);
});
test('timeline editing, duplicate, reorder, delete, persist, export JSON',async({page})=>{
 await page.goto(base+'/cinematic-studio.html');await page.waitForFunction(()=>window.studioReady);
 await page.getByRole('button',{name:'Select shot 2: A new rider'}).click();
 await page.locator('#shot-name').fill('Horse entrance');await page.locator('#shot-name').press('Tab');
 await page.locator('#duration').fill('6');await page.locator('#duration').press('Tab');
 await expect(page.locator('#count')).toContainText('20.0s');
 await page.locator('#duplicate').click();await expect(page.locator('#shots button')).toHaveCount(6);
 await page.locator('#earlier').click();await expect(page.locator('#shot-number')).toContainText('2 / 6');
 await page.locator('#delete').click();await expect(page.locator('#shots button')).toHaveCount(5);
 await page.reload();await page.waitForFunction(()=>window.studioReady);await expect(page.getByRole('button',{name:'Select shot 2: Horse entrance'})).toBeVisible();
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()]);expect(download.suggestedFilename()).toMatch(/\.json$/);
 await page.locator('#add').click();await expect(page.locator('#shots button')).toHaveCount(6);
});
test('import a short project and export actual movie on supported Chromium',async({page})=>{
 await page.goto(base+'/cinematic-studio.html');await page.waitForFunction(()=>window.studioReady);
 const p={version:1,title:'Test film',music:false,shots:[{name:'One shot',scene:'ghost',duration:1,camera:'push',caption:'Test subtitle'}]};
 await page.locator('#import-file').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});
 await expect(page.locator('#title')).toHaveValue('Test film');await expect(page.locator('#shots button')).toHaveCount(1);
 await expect(page.locator('#music')).toHaveText('Music OFF');
 const supports=await page.evaluate(()=>!!document.createElement('canvas').captureStream&&typeof MediaRecorder!=='undefined');
 if(supports){const [download]=await Promise.all([page.waitForEvent('download',{timeout:12000}),page.locator('#export').click()]);expect(download.suggestedFilename()).toMatch(/\.(mp4|webm)$/);await expect(page.locator('#export-status')).toContainText('Movie exported')}
});
test('arcade includes studio and rendered sample responds',async({page,request})=>{
 await page.goto(base+'/arcade.html');await expect(page.getByRole('link',{name:'Cinematic Studio'})).toBeVisible();const r=await request.get(base+'/cinematic-studio/ghosts-last-ride.mp4');expect(r.ok()).toBe(true);expect(r.headers()['content-type']).toBe('video/mp4');expect((await r.body()).length).toBeGreaterThan(100000);
});
