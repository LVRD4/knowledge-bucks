import { expect, test, type Locator, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame, total, type JarId } from "../../packages/sim/src/index.ts";

const game = (page: Page) => page.evaluate(() => window.town.G);
const jar = (page: Page, id: JarId) => page.locator(`#sheet [data-jar=${id}]`);
const notes = (page: Page) => page.locator("#sheet .note");
const pileOf = async (page: Page) => (await notes(page).allTextContents()).reduce((a, t) => a + Number(t.replace(/\D/g, "")), 0);

/** Opens the game with the first parcel in hand, delivers it, and waits for the jars. */
async function getPaid(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  const g = newGame(5, "gaming", content);
  await page.addInitScript((save) => { if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save); },
    JSON.stringify({ g, u: { look: 0, view: "walk", told: {}, x: -17, z: 11, parcel: 0 }, m: g }));
  await page.goto("/play");
  await page.locator("#act").tap();
  await expect(page.locator("#sheet h2")).toHaveText("You got paid!", { timeout: 30_000 });
  return problems;
}

/** Drags a note and lets go over the middle of `to`. */
async function drag(page: Page, note: string, to: Locator) {
  const a = (await notes(page).filter({ hasText: note }).first().boundingBox())!, b = (await to.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 20, a.y + 40, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
}

test("the first pay: drag it, tap it, take it back, and each jar says what it is for", async ({ page }) => {
  const problems = await getPaid(page);
  const sheet = page.locator("#sheet"), says = sheet.locator(".bubble"), start = await game(page);
  expect(await pileOf(page)).toBe(start.cash);
  await expect(says).toContainText("Drag the money into your jars");

  // Dragging needs the notes and the jars on screen together: on a usual phone, a small one, and one held sideways.
  for (const [width, height] of [[844, 390], [320, 568], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    const spare = await page.evaluate(() => { const s = document.getElementById("sheet")!; return [innerWidth - document.documentElement.scrollWidth, s.clientHeight - s.scrollHeight]; });
    expect(spare, `nothing to scroll at ${width} by ${height}`).toEqual([0, 0]);
  }

  await drag(page, "$100", jar(page, "bills"));
  await expect.poll(async () => (await game(page)).jars.bills).toBe(100);
  await expect(says).toContainText("$850 is due when the month ends");
  await expect(jar(page, "bills")).toContainText("$100");

  await notes(page).filter({ hasText: "$50" }).first().tap();
  await jar(page, "safety").tap();
  await expect(says).toContainText("Things break");
  await jar(page, "goal").tap();
  await expect(says).toContainText("gaming corner");

  const now = await game(page);
  expect(now.jars.safety).toBe(50);
  expect(now.jars.goal).toBeGreaterThan(0);
  expect(total(now)).toBe(total(start));
  expect(await pileOf(page)).toBe(now.cash);

  await sheet.getByRole("button", { name: "Take it back" }).tap();
  expect((await game(page)).jars.goal).toBe(0);
  expect(await pileOf(page)).toBe((await game(page)).cash);

  await sheet.getByRole("button", { name: "Done" }).tap();
  await expect(sheet).toBeHidden();
  await expect(page.locator("#toast")).toContainText("money bar");
  expect(problems).toEqual([]);
});

test("the first pay: a note dropped outside the jars goes back, and leaving it all is fine", async ({ page }) => {
  await getPaid(page);
  const sheet = page.locator("#sheet"), start = await game(page), count = await notes(page).count();
  await drag(page, "$100", sheet.locator("h2"));
  await expect(notes(page)).toHaveCount(count);
  await expect(sheet.getByRole("button", { name: "Take it back" })).toBeDisabled();
  await sheet.getByRole("button", { name: "Done" }).tap();
  await expect(sheet).toBeHidden();
  expect(await game(page)).toEqual(start);
});

test("the first pay: works with a keyboard and reduced motion, and closing the game loses nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await getPaid(page);
  const count = await notes(page).count();
  // The jar keeps the focus, so every note can go in without moving. One press too many does nothing.
  await jar(page, "bills").focus();
  for (let i = 0; i <= count; i++) await page.keyboard.press("Enter");
  await expect(notes(page)).toHaveCount(0);
  const now = await game(page);
  expect(now.cash).toBe(0);
  expect(now.jars.bills).toBeGreaterThan(500);
  await page.reload();
  await expect(page.locator("#mbills")).toHaveText(`$${now.jars.bills}`);
  expect(await game(page)).toEqual(now);
});
