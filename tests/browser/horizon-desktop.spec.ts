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
    await page.mouse.move(view.x + view.width/2, view.y + view.height/2);
    await expect(page.locator('#mouse-flight-cue')).toHaveClass(/armed/);
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#mouse-flight-cue')).not.toHaveClass(/armed/);
  }
  await page.keyboard.press('p');
  await expect(page.locator('#pause-screen')).toBeVisible();
});
