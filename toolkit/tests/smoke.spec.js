import { test, expect } from '@playwright/test';
test('Phaser canvas starts and player responds', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#phaser canvas')).toBeVisible();
  await expect(page.locator('#phaser-status')).toHaveText('Ready');
  await page.getByRole('button',{name:'Move player'}).click();
  await expect(page.locator('#phaser-status')).toHaveText('Player x: 80');
});
test('Three.js renders and rotates on input', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#three canvas')).toBeVisible();
  await expect(page.locator('#three-status')).toHaveText('Ready');
  await page.getByRole('button',{name:'Rotate cube'}).click();
  await expect(page.locator('#three-status')).toHaveText('Rotation: 45°');
});
for (const [name,file,selector] of [
  ['Final Showdown','aura-final-showdown.html','#start'],
  ['Street Ball','street-ball-v05.html','#c'],
  ['Reel Legends','reel-legends-v11.html','#act'],
  ['Buck Fever','buck-fever-season-one-rc4.html','#go'],
  ['Fourth and Glory','fourth-glory-v02.html','#kick']
]) {
  test(name+' legacy page opens', async ({page}) => {
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    const response = await page.goto('http://127.0.0.1:4174/'+file);
    expect(response.status()).toBe(200);
    await expect(page.locator(selector)).toBeVisible();
    expect(errors).toEqual([]);
  });
}
