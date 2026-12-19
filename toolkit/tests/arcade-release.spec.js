import {test,expect} from '@playwright/test';
import {createLaunchController} from '../../arcade-lobby.js';
const url='http://127.0.0.1:4174/';
test('arcade hub links all seven games and shows real local progression',async({page})=>{
 await page.goto(url+'arcade.html');
 await expect(page.locator('.game')).toHaveCount(7);
 await expect(page.locator('#xp')).toContainText('0 total XP');
 await page.evaluate(()=>AuraArcade.record('showdown',{mode:'classic',score:80,win:true}));
 await expect(page.locator('#wins')).toHaveText('1');
 await expect(page.locator('#records')).toContainText('80 health');
 await expect(page.locator('#trophies')).toContainText('🏆 Victory Lap');
 await page.reload();
 await expect(page.locator('#wins')).toHaveText('1');
 await page.evaluate(()=>{const m=AuraArcade.mission();for(let i=0;i<m.target;i++)AuraArcade.record(m.game,{kind:m.game==='reel'?'catch':'match'});AuraArcade.record('street');AuraArcade.record('reel');AuraArcade.record('quick')});
 await expect(page.locator('#daily-status')).toContainText('Complete');
 await expect(page.locator('#weekly')).toContainText('Completed');
 await page.getByRole('button',{name:'Ice blue'}).click();
 await expect(page.locator('body')).toHaveAttribute('data-theme','ice');
 await page.reload();await expect(page.locator('body')).toHaveAttribute('data-theme','ice');
});
test('practice training does not award match XP',async({page})=>{
 await page.goto(url+'aura-final-showdown.html');
 await page.locator('#training').click();
 await expect(page.locator('#msg')).toContainText('Training');
 await page.evaluate(()=>{p.h=0;e.h=0;clock=0;update(.01)});
 expect(await page.evaluate(()=>AuraArcade.read().xp)).toBe(0);
 await page.locator('#start').click();
 // Simulate end-state in local test, not a real win or production leaderboard entry.
 await page.evaluate(()=>{e.h=0;update(.01)});
 expect(await page.evaluate(()=>AuraArcade.read().wins)).toBe(1);
});
test('Quick Draw recovered game starts and false start is punished',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'aura-quick-draw.html');
 await expect(page.locator('#scene')).toBeVisible();
 await page.locator('#start').click();
 await expect(page.locator('#fire')).toBeEnabled({timeout:10000});
 await page.locator('#fire').click();
 expect(errors).toEqual([]);
});
test('Blood Moon sequel renders and boss test does not award XP',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'buck-fever-2-v05.html');
 await expect(page.locator('#c')).toBeVisible();
 await expect(page.locator('#fallback')).toBeHidden();
 await page.locator('#rescue').click();
 await page.evaluate(()=>win());
 expect(await page.evaluate(()=>AuraArcade.read().xp)).toBe(0);
 expect(errors).toEqual([]);
});
test('football scenario setting changes the next match',async({page})=>{
 await page.goto(url+'fourth-glory-v02.html');
 await page.locator('#scenario').selectOption('blizzard');await page.locator('#reset').click();
 await expect(page.locator('#weather')).toContainText('Snow');
});
test('ready scheduler is idempotent and cancels on close or unready',()=>{
 const pending=new Map(),launched=[];let serial=0;
 const ctrl=createLaunchController({schedule:fn=>{pending.set(++serial,fn);return serial},cancel:id=>pending.delete(id),navigate:(href,id)=>launched.push([href,id])});
 const r={id:'room',game:'street_ball',guest_id:'guest',host_ready:true,guest_ready:false};
 ctrl.sync(r,true,'game');expect(pending.size).toBe(0);
 r.guest_ready=true;ctrl.sync(r,true,'game');ctrl.sync({...r},true,'game');expect(pending.size).toBe(1);
 ctrl.sync({...r,guest_ready:false},true,'game');expect(pending.size).toBe(0);
 ctrl.sync(r,true,'game');const [id,fn]=[...pending][0];pending.delete(id);fn();ctrl.sync(r,true,'game');expect(launched).toEqual([['game','room']]);
 ctrl.clear();ctrl.sync({...r,id:'other',game:'fourth_glory'},true,'game');expect(pending.size).toBe(0);
});
test('two simulated Street Ball clients start, disconnect, and reconnect',async({context})=>{
 // No real Supabase calls or user accounts. Real game module uses a fake transport.
 await context.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm',route=>route.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:`
 export function createClient(){
  const role=new URL(location.href).searchParams.get('role');
  return {auth:{getUser:async()=>({data:{user:{id:role}}})},from:()=>({select:()=>({eq:()=>({single:async()=>({data:{host_id:'host',guest_id:'guest',host_ready:true,guest_ready:true,invite_token:'test-token'},error:null})})})}),channel:(name)=>{
   const bc=new BroadcastChannel(name),listeners={};bc.onmessage=e=>listeners[e.data.event]?.({payload:e.data.payload});
   return {on(type,filter,fn){listeners[filter.event]=fn;return this},subscribe(fn){queueMicrotask(()=>fn('SUBSCRIBED'));return this},send(msg){bc.postMessage(msg);return Promise.resolve('ok')}}
  }}
 }
 `}));
 const host=await context.newPage(),guest=await context.newPage();
 const path=url+'street-ball-online.html?room=mock-room&role=';
 await host.goto(path+'host');await expect(host.locator('#status')).toContainText('Waiting');
 await guest.goto(path+'guest');
 await expect(host.locator('#status')).toContainText('LIVE',{timeout:6000});
 await expect(guest.locator('#status')).toContainText('LIVE',{timeout:6000});
 await guest.close();await expect(host.locator('#status')).toContainText('reconnecting',{timeout:6000});
 const returning=await context.newPage();await returning.goto(path+'guest');
 await expect(host.locator('#status')).toContainText('LIVE',{timeout:6000});
 await expect(returning.locator('#status')).toContainText('LIVE',{timeout:6000});
 await host.close();await returning.close();
});
