import {test, expect} from '@playwright/test';

test('Horizon leaves room for flight and mouse steering on laptops', async ({page}) => {
  await page.setViewportSize({width:1366,height:680});
  await page.goto('./?game=horizon');
  await page.locator('#start').click();
  const canvas = page.locator('#flight-view');
  await expect(page.locator('#touch-controls')).toBeHidden();
  for (const [width,height] of [[1366,680],[1024,600]]) {
    await page.setViewportSize({width,height});
    await expect.poll(async () => (await canvas.boundingBox())!.height).toBeGreaterThan(height - 100);
    const box = async (selector:string) => (await page.locator(selector).boundingBox())!;
    const score = await box('#hud-score'), compass = await box('.compass-panel');
    expect(score.x + score.width).toBeLessThan(compass.x);
    expect(compass.x + compass.width).toBeLessThan((await box('#shield-box')).x);
    const mission = await box('.mission-readout');
    expect(mission.y + mission.height).toBeLessThan((await box('.systems-panel')).y);
    const view = await box('#flight-view');
    await expect(page.locator('#mouse-flight-cue, #mouse-flight-tether')).toHaveCount(0);
  }
  await page.keyboard.press('p');
  await expect(page.locator('#pause-screen')).toBeVisible();
});

test('Horizon captures the mouse, takes WASD input, and releases the pointer for the controls guide', async ({page}) => {
  await page.setViewportSize({width:1280,height:720});
  await page.goto('./?game=horizon');
  await page.getByRole('tab',{name:'Controls',exact:true}).click();
  await expect(page.locator('#controls')).toHaveValue('mouse');
  await expect(page.locator('#control-summary')).toContainText('Yaw left / right');
  await page.locator('#cruise-button').click();
  const locked = () => page.evaluate(() => document.pointerLockElement?.id || '');
  await expect.poll(locked).toBe('flight-view');
  await page.keyboard.down('w');
  await expect(page.locator('#pitch-readout')).toHaveText(/PITCH \+[1-9]/);
  await page.keyboard.up('w');
  await page.keyboard.down('d');
  await expect(page.locator('#pitch-readout')).not.toHaveText(/HDG 000°/);
  await page.keyboard.up('d');
  await page.keyboard.press('h');
  await expect.poll(locked).toBe('');
  await expect(page.locator('#pause-control-summary')).toBeVisible();
  await expect(page.locator('#resume')).toBeInViewport();
  await page.locator('#resume').click();
  await expect.poll(locked).toBe('flight-view');
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause-screen')).toBeVisible();
  await expect.poll(locked).toBe('');
});
