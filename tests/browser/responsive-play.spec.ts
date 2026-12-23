import {expect, test, type Locator} from '@playwright/test';
import {openFromHome} from './navigation.ts';

async function reachable(button: Locator) {
  await expect(button).toBeVisible();
  await expect.poll(() => button.evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
      el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  })).toBe(true);
}

test.describe('mouse-only laptop', () => {
  test.use({hasTouch:false, viewport:{width:1024,height:600}});

  test('board and puzzle controls sit beside the board', async ({page}) => {
    for (const game of ['chinese','sudoku']) {
      await page.goto('./');
      await page.getByRole('button',{name:'Tiltu’s Games home',exact:true}).click();
      await openFromHome(page,game);
      const board = page.locator('.workspace-board:not(.board-loading)');
      await expect(board).toBeVisible();
      await expect.poll(async () => (await board.boundingBox())!.height).toBeGreaterThan(380);
      await reachable(page.locator('[data-workspace-zoom]'));
    }
  });

  test('Patience enlarges and pans with a mouse on a wide table', async ({page}) => {
    await page.goto('./');
    await openFromHome(page,'patience');
    await page.locator('[data-workspace-zoom]').click();
    await page.locator('[data-workspace-pan]').click();
    const surface = page.locator('.workspace-surface');
    const r = (await surface.boundingBox())!;
    await page.mouse.move(r.x + r.width/2, r.y + r.height/2);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width/2 - 100, r.y + r.height/2);
    await page.mouse.up();
    await expect.poll(() => surface.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  });

  test('Neon Void keeps desktop actions beside a tall playfield', async ({page}) => {
    await page.goto('./?game=void');
    await page.locator('#launch-btn').click();
    await expect.poll(async () => (await page.locator('#game-layer').boundingBox())!.height).toBeGreaterThan(360);
    await reachable(page.locator('#fire-btn'));
    await reachable(page.locator('#dash-btn'));
  });
});

test.describe('landscape phone', () => {
  test.use({hasTouch:true,isMobile:true,viewport:{width:740,height:360}});

  test('small phones keep Horizon pause clear of the steering stick', async ({page}) => {
    await page.setViewportSize({width:568,height:320});
    await page.goto('./?game=horizon');
    await page.locator('#cruise-button').tap();
    await reachable(page.locator('#touch-stick'));
    await reachable(page.locator('#pause-button'));
    await page.locator('#pause-button').tap();
    await expect(page.locator('#pause-screen')).toBeVisible();
  });

  test('Archive Patrol keeps the flight controls below the world', async ({page}) => {
    await page.goto('./');
    await openFromHome(page,'salvage');
    await page.locator('[data-action-arcade="play"]').tap();
    const field = (await page.locator('#action-canvas').boundingBox())!;
    expect(field.height).toBeGreaterThan(100);
    const fire = page.locator('.thumb-fire');
    await reachable(fire);
    expect((await fire.boundingBox())!.y).toBeGreaterThanOrEqual(field.y + field.height);
  });

  test('Ballistics keeps the field, arsenal and fire button in view', async ({page}) => {
    await page.goto('./?game=ballistics');
    await page.locator('#practice-button').tap();
    await expect.poll(async () => (await page.locator('#battlefield').boundingBox())!.height).toBeGreaterThan(170);
    for (const selector of ['#weapon-select','.touch-fire','#pause-button']) await reachable(page.locator(selector));
  });

  test('TetriGrid keeps a full stack and both rows of controls', async ({page}) => {
    await page.goto('./');
    await openFromHome(page,'blocks');
    await page.locator('[data-action-arcade="play"]').tap();
    await expect.poll(async () => (await page.locator('#action-canvas').boundingBox())!.height).toBeGreaterThan(220);
    const hold = page.locator('.tg-touch [data-action-hold="hold"]');
    await expect(hold).toBeEnabled({timeout:15000});
    await reachable(hold);
    await hold.tap();
    await expect(hold).toBeDisabled();
    await page.locator('.tg-touch [data-action-hold="hard"]').tap();
    await expect(hold).toBeEnabled();
  });
});
