/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';

// Gebaren op de netwerkkaart (7/12, punt 14): slepen (pannen), scrollwiel, knijpen met twee vingers, tikken en
// personen verslepen in de bewerkmodus. Moet hetzelfde blijven na het opsplitsen van NetworkMap (useMapGestures).

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('input[type=email]').fill('bjorn@e2e.test');
  await page.locator('input[type=password]').fill('dev-password');
  await page.getByRole('button', { name: 'Inloggen' }).click();
  await expect(page.getByRole('heading', { name: 'Ons Netwerk' })).toBeVisible();
}

async function addPerson(page: Page, name: string, category: string) {
  await page.goto('/personen/nieuw');
  await page.getByPlaceholder('Voornaam').fill(name);
  await page.getByRole('button', { name: category, exact: true }).click();
  await page.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.getByRole('heading', { name })).toBeVisible();
}

// De kaart-laag: translate(x, y) scale(k)
async function view(page: Page) {
  const t = await page.locator('svg[aria-label^="Netwerkkaart"] g[style*="transform"]').first().evaluate((g) => (g as SVGGElement).style.transform);
  const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\) scale\(([\d.]+)\)/.exec(t);
  if (!m) throw new Error('geen transform: ' + t);
  return { x: +m[1]!, y: +m[2]!, k: +m[3]! };
}

// Echte aanraking via Chromium (zoals een vinger op de iPhone), één sessie per test
const sessions = new WeakMap<Page, Awaited<ReturnType<ReturnType<Page['context']>['newCDPSession']>>>();
async function touch(page: Page, type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) {
  let cdp = sessions.get(page);
  if (!cdp) { cdp = await page.context().newCDPSession(page); sessions.set(page, cdp); }
  await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p, id) => ({ x: p.x, y: p.y, id })) });
}

test('kaart: pannen, zoomen, knijpen, tikken en verslepen', async ({ page }) => {
  await login(page);
  await addPerson(page, 'Thomas', 'Goede vrienden');
  await page.goto('/netwerk');
  const map = page.locator('svg[aria-label^="Netwerkkaart"]');
  await expect(page.getByRole('button', { name: /^Thomas, Goede vrienden/ })).toBeVisible();
  await page.waitForTimeout(600);
  const box = (await map.boundingBox())!;
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;

  // 1. Slepen met één vinger op een lege plek = pannen
  const v0 = await view(page);
  const sx = box.x + 30, sy = box.y + box.height - 90;
  await touch(page, 'touchStart', [{ x: sx, y: sy }]);
  for (let i = 1; i <= 6; i++) await touch(page, 'touchMove', [{ x: sx + i * 10, y: sy - i * 5 }]);
  await touch(page, 'touchEnd', []);
  const v1 = await view(page);
  expect(Math.round(v1.x - v0.x)).toBe(60);
  expect(Math.round(v1.y - v0.y)).toBe(-30);
  expect(v1.k).toBeCloseTo(v0.k, 5);

  // 2. Knijpen met twee vingers = zoomen rond het midden tussen de vingers
  const a = { x: cx - 40, y: cy }, b = { x: cx + 40, y: cy };
  await touch(page, 'touchStart', [a, b]);
  for (let i = 1; i <= 5; i++) await touch(page, 'touchMove', [{ x: a.x - i * 8, y: a.y }, { x: b.x + i * 8, y: b.y }]);
  await touch(page, 'touchEnd', []);
  const v2 = await view(page);
  expect(v2.k / v1.k).toBeCloseTo(160 / 80, 2);

  // 3. Scrollwiel = zoomen (uit)
  await page.mouse.move(cx, cy);
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(100);
  const v3 = await view(page);
  expect(v3.k).toBeLessThan(v2.k);

  // 4. Bewerkmodus: persoon verslepen met de vinger → nieuwe plek blijft bewaard
  const node = page.getByRole('button', { name: /^Thomas, Goede vrienden/ });
  const before = await node.getAttribute('transform');
  await page.getByRole('button', { name: 'Verplaatsen' }).click();
  const nb = (await node.boundingBox())!;
  const p0 = { x: nb.x + nb.width / 2, y: nb.y + nb.height / 2 };
  await touch(page, 'touchStart', [p0]);
  for (let i = 1; i <= 6; i++) await touch(page, 'touchMove', [{ x: p0.x + i * 6, y: p0.y + i * 4 }]);
  await touch(page, 'touchEnd', []);
  await page.waitForTimeout(400);
  const after = await node.getAttribute('transform');
  expect(after).not.toBe(before);
  await page.getByRole('button', { name: 'Klaar' }).click();
  await page.reload();
  await expect(node).toBeVisible();
  expect(await node.getAttribute('transform')).toBe(after);

  // 5. Tikken op een persoon = profiel openen
  await page.getByRole('button', { name: /^Thomas, Goede vrienden/ }).tap();
  await expect(page.getByRole('heading', { name: 'Thomas' })).toBeVisible();
});
