import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame, type GameState } from "../../packages/sim/src/index.ts";

const game = (page: Page) => page.evaluate(() => window.town.G);
const ripe = { crop: "tomato", left: 0, hurt: false };

/** Opens the game from a save. Returns the errors the page has thrown so far. */
async function open(page: Page, more: Partial<GameState>, at: { x: number; z: number; parcel?: number }) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  const g = { ...newGame(5, "gaming", content), ...more };
  await page.addInitScript((save) => { if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save); },
    JSON.stringify({ g, u: { look: 0, view: "walk", told: { jars: 1 }, ...at }, m: g }));
  await page.goto("/play");
  return problems;
}

/** How many different colors the island shows. An empty sea and sky has one. */
const colors = (page: Page) => page.evaluate(() => {
  (window.town as unknown as { render(): void }).render();
  const c = document.createElement("canvas"); c.width = c.height = 40;
  const g = c.getContext("2d")!; g.drawImage(document.getElementById("c") as HTMLCanvasElement, 0, 0, 40, 40);
  const d = g.getImageData(0, 0, 40, 40).data, seen = new Set<number>();
  for (let i = 0; i < d.length; i += 4) seen.add((d[i]! >> 4) * 256 + (d[i + 1]! >> 4) * 16 + (d[i + 2]! >> 4));
  return seen.size;
});

test("the garden: planting and picking play a scene, and a tap skips it", async ({ page }) => {
  const problems = await open(page, { cash: 500, beds: [null, ripe] }, { x: -7.6, z: -4.6 });
  const sheet = page.locator("#sheet"), skip = page.locator("#skip"), title = sheet.locator("h2");
  await expect(page.locator("#act")).toHaveText("Garden");
  expect(await colors(page), "the island is drawn").toBeGreaterThan(8);
  await page.locator("#act").tap();

  await sheet.getByRole("button", { name: /^Lettuce/ }).tap();
  // The rules ran before the scene, so the seeds are already paid for.
  expect((await game(page)).beds[0]).toEqual({ crop: "lettuce", left: 1, hurt: false });
  await expect(skip).toBeHidden();
  await expect(title).toHaveText("Garden");

  await sheet.getByRole("button", { name: "Pick" }).tap();
  await skip.tap({ timeout: 1500 }).catch(() => {}); // On a slow computer it can end by itself first.
  await expect(skip).toBeHidden();
  await expect(sheet).toContainText("9 tomatoes");
  await sheet.getByRole("button", { name: "Done" }).tap();
  expect(await colors(page), "the island is still drawn after a scene").toBeGreaterThan(8);
  expect(problems).toEqual([]);
});

test("closing the game in the middle of a scene loses nothing", async ({ page }) => {
  await open(page, { cash: 500 }, { x: -17, z: 11, parcel: 0 });
  await expect(page.locator("#act")).toHaveText("Deliver");
  await page.locator("#act").tap();
  const { cash, shiftsLeft } = await game(page);
  expect(cash).toBeGreaterThan(500);
  await page.reload();
  await expect(page.locator("#end")).toHaveText("End month 1");
  const after = await game(page);
  expect([after.cash, after.shiftsLeft]).toEqual([cash, shiftsLeft]);
});

test("neighbors: talking and giving a present", async ({ page }) => {
  const problems = await open(page, { stock: { berry: { n: 3, cost: 10 } } }, { x: -16.5, z: 1.2 });
  const sheet = page.locator("#sheet");
  await expect(page.locator("#act")).toHaveText("Talk to Dez");
  await page.locator("#act").tap();
  await sheet.getByRole("button", { name: /^Strawberries/ }).tap();
  await expect(sheet).toContainText("My favorite!");
  expect((await game(page)).friends.dez).toMatchObject({ points: 4, given: true });
  // The words stay low on the screen, so both faces can be seen above them.
  expect((await sheet.boundingBox())!.y).toBeGreaterThan(844 * 0.4);
  await sheet.getByRole("button", { name: "Bye" }).tap();
  await expect(sheet).toBeHidden();
  expect(problems).toEqual([]);
});

test("on a phone held sideways, the words sit beside the two people talking", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, {}, { x: -16.5, z: 1.2 });
  await expect(page.locator("#act")).toHaveText("Talk to Dez");
  await page.locator("#act").tap();
  const box = (await page.locator("#sheet").boundingBox())!;
  expect(box.x, "the left side is free for their faces").toBeGreaterThan(844 * 0.45);
  expect(box.y).toBeGreaterThanOrEqual(0);
  await page.locator("#sheet").getByRole("button", { name: "Bye" }).tap();
  await expect(page.locator("#sheet")).toBeHidden();
});

test("with reduced motion there are no scenes to wait for", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const problems = await open(page, { cash: 500, beds: [null, ripe] }, { x: -7.6, z: -4.6 });
  await page.evaluate(() => { const w = window as unknown as { scenes: number }; w.scenes = 0; new MutationObserver(() => { if (!document.getElementById("skip")!.hidden) w.scenes++; }).observe(document.getElementById("skip")!, { attributes: true }); });
  await page.locator("#act").tap();
  await page.locator("#sheet").getByRole("button", { name: "Pick" }).tap();
  await expect(page.locator("#sheet")).toContainText("9 tomatoes");
  expect(await page.evaluate(() => (window as unknown as { scenes: number }).scenes)).toBe(0);
  expect(problems).toEqual([]);
});
