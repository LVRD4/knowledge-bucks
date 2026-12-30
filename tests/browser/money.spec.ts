import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame, type GameState } from "../../packages/sim/src/index.ts";

const usd = (n: number) => "$" + n.toLocaleString("en-US");
const game = (page: Page) => page.evaluate(() => window.town.G);

/** The money bar has caught up with the real numbers. */
async function barIsRight(page: Page) {
  const { cash, jars } = await game(page);
  for (const [id, n] of [["mcash", cash], ["mbills", jars.bills], ["mgoal", jars.goal], ["msafe", jars.safety]] as const) await expect(page.locator(`#${id}`)).toHaveText(usd(n));
}

/** Opens the game from a save, and writes down every chip that flies, however fast it goes. */
async function open(page: Page, more: Partial<GameState>, at: { x: number; z: number; parcel?: number }) {
  const g = { ...newGame(5, "gaming", content), ...more };
  await page.addInitScript((save) => {
    if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save);
    const seen: string[] = [];
    Object.assign(window, { chips: seen });
    new MutationObserver((all) => all.forEach((m) => m.addedNodes.forEach((n) => { if (n instanceof HTMLElement && n.classList.contains("chip")) seen.push(n.textContent ?? ""); }))).observe(document, { childList: true, subtree: true });
  }, JSON.stringify({ g, u: { look: 0, view: "walk", told: { jars: 1 }, ...at }, m: g }));
  await page.goto("/play");
}
const chips = (page: Page) => page.evaluate(() => (window as unknown as { chips: string[] }).chips);

test("money flies in and out, and the log remembers it", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  const sheet = page.locator("#sheet"), title = sheet.locator("h2");
  const tap = (name: string | RegExp) => sheet.getByRole("button", { name, exact: typeof name === "string" }).tap();
  await open(page, { cash: 500, jars: { bills: 0, goal: 200, safety: 0 } }, { x: -17, z: 11, parcel: 0 });

  await test.step("pay flies into spending money", async () => {
    await page.locator("#act").tap();
    const pay = (await game(page)).cash - 500;
    expect(pay).toBeGreaterThan(0);
    await expect.poll(() => chips(page)).toEqual([`+${usd(pay)} Pay, delivery`]);
    await barIsRight(page);
  });

  await test.step("buying from two jars shows one label with the whole price", async () => {
    await page.evaluate(() => { window.town.U.x = -15; window.town.U.z = -3.6; });
    await expect(page.locator("#act")).toHaveText("Shop");
    await page.locator("#act").tap();
    await tap("$380");
    await expect.poll(async () => (await chips(page)).slice(1)).toEqual(["−$380 Gaming desk"]);
    await barIsRight(page);
    await tap("Done");
  });

  await test.step("dragging a slider sends no chips and leaves one line", async () => {
    await page.locator("#money").tap();
    const safety = page.locator("#j-safety");
    for (const n of ["40", "90", "60"]) await safety.fill(n);
    await barIsRight(page);
    expect(await chips(page)).toHaveLength(2);
    await tap("Look");
    await expect(title).toHaveText("Money log");
    await expect(sheet.locator(".line")).toHaveText([/^Moved to Safety.*\$60/, /^Gaming desk.*From Spending and Goal.*−\$380/, /^Pay, delivery.*\+\$/]);
    await tap("In");
    await expect(sheet.locator(".line")).toHaveCount(1);
    await tap("Out");
    await expect(sheet.locator(".line")).toHaveText([/^Gaming desk/]);
    expect(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth), "sheet is wider than the phone").toBe(true);
    await tap("Done");
  });

  await test.step("the end of the month can be skipped, and the bar lands on the real numbers", async () => {
    await page.locator("#end").tap();
    await tap("End month");
    await expect(title).toHaveText("End of month 1");
    await tap(/Skip|Next/);
    if ((await title.textContent()) === "End of month 1") await tap("Next");
    await expect(title).toHaveText("Month 1 is done");
    await barIsRight(page);
    await tap("Start month 2");
  });

  await test.step("the log is still there after closing the game", async () => {
    await page.reload();
    await page.locator("#note").tap();
    await tap("Look");
    await expect(sheet).toContainText("Month 2, so far");
    await tap("The month before");
    await expect(sheet).toContainText("Rent");
    await expect(sheet).toContainText("Where did it go?");
  });
  expect(problems).toEqual([]);
});

test("on a very slow phone, the money bar still ends on the real numbers", async ({ page }) => {
  // One frame every 1.8 seconds, so the counting is still going when the chips are done.
  await page.addInitScript(() => { window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 1800); });
  await open(page, { cash: 500, jars: { bills: 0, goal: 300, safety: 0 } }, { x: -15, z: -3.6 });
  await expect(page.locator("#act")).toHaveText("Shop");
  await page.locator("#act").tap();
  await page.locator("#sheet").getByRole("button", { name: "$380" }).tap();
  await page.waitForTimeout(6000);
  expect(await page.locator("#mgoal").textContent()).toBe("$0");
  expect(await page.locator("#mcash").textContent()).toBe("$420");
});

test("finishing a goal shows the player's own room, then lets them place the last piece", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  await open(page, { cash: 500, owned: ["bean", "rug"], jars: { bills: 0, goal: 380, safety: 0 } }, { x: -15, z: -3.6 });
  await expect(page.locator("#act")).toHaveText("Shop");
  await page.locator("#act").tap();
  const sheet = page.locator("#sheet");
  await sheet.getByRole("button", { name: "$380" }).tap();
  await expect(sheet.locator("h2")).toHaveText("Gaming corner complete!");
  const picture = sheet.getByRole("img", { name: "Your room with the gaming corner in it" });
  expect(await picture.evaluate((el: HTMLImageElement) => el.decode().then(() => el.naturalWidth))).toBe(640);
  expect((await game(page)).placed, "the picture places nothing").toHaveLength(2);
  await sheet.getByRole("button", { name: "Place it now" }).tap();
  await expect(page.locator("#tput")).toBeEnabled();
  await page.locator("#tput").tap();
  await expect.poll(async () => (await game(page)).placed.map((p) => p.item)).toContain("desk");
  expect(problems).toEqual([]);
});

test("with reduced motion, labels and numbers change but nothing flies", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, { cash: 500 }, { x: -17, z: 11, parcel: 0 });
  await page.evaluate(() => { Object.assign(window, { moved: 0 }); const a = Element.prototype.animate; Element.prototype.animate = function (...x) { (window as unknown as { moved: number }).moved++; return a.apply(this, x); }; });
  await page.locator("#act").tap();
  await expect.poll(async () => (await chips(page)).length).toBe(1);
  await barIsRight(page);
  expect(await page.evaluate(() => (window as unknown as { moved: number }).moved)).toBe(0);
});
