import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame, type GameState } from "../../packages/sim/src/index.ts";

const game = (page: Page) => page.evaluate(() => window.town.G);

/** Opens the game from a save, standing at the bank or the store. */
async function open(page: Page, place: "bank" | "store", more: Partial<GameState>) {
  const g = { ...newGame(5, "gaming", content), ...more };
  const spot = place === "bank" ? { x: -13, z: 25.8 } : { x: -15, z: -3.6 };
  await page.addInitScript((save) => {
    if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save);
  }, JSON.stringify({ g, u: { look: 0, view: "walk", ...spot }, m: g }));
  await page.goto("/play");
  await page.locator("#act").tap();
}

test("borrowing for the cart, and paying with a card", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  const sheet = page.locator("#sheet"), title = sheet.locator("h2");
  const tap = (name: string | RegExp) => sheet.getByRole("button", { name }).tap();

  await open(page, "bank", { month: 6, cash: 2500 });
  await tap("Look");
  await expect(title).toHaveText("Borrowing");
  await expect(sheet).toContainText("$520 in all. $40 of that is interest.");

  await test.step("a loan joins the bills and leaves cash alone", async () => {
    await sheet.getByRole("button", { name: "Borrow" }).first().tap();
    await expect(title).toHaveText("Borrow $480?");
    await tap("Borrow it");
    await expect(sheet).toContainText("You still make 4 payments of $130");
    expect((await game(page)).cash).toBe(2500);
  });

  await test.step("get a card and use it at the store", async () => {
    await tap("Get it");
    await expect(sheet).toContainText("Nothing to pay.");
    await tap("Done");
    await page.evaluate(() => { window.town.U.x = -15; window.town.U.z = -3.6; });
    await expect(page.locator("#act")).toHaveText("Shop");
    await page.locator("#act").tap();
    await tap("Pay for the sofa with your card");
    await tap("Use the card");
    const g = await game(page);
    expect([g.cash, g.card?.balance]).toEqual([2500, 220]);
    await tap("Done");
  });

  await test.step("the month report shows trust going up", async () => {
    await page.locator("#end").tap();
    await tap("End month");
    await tap("Next");
    await expect(sheet).toContainText("Trust score");
    await expect(sheet).toContainText(/Up \d+ this month/);
    await tap(/^Start month 7/);
  });

  await test.step("the card bill warns about small payments, then gets paid", async () => {
    await page.evaluate(() => { window.town.U.x = -13; window.town.U.z = 25.8; });
    await expect(page.locator("#act")).toHaveText("Go to the bank");
    await page.locator("#act").tap();
    await tap("Look");
    await expect(sheet).toContainText("If you only ever make the smallest payment");
    await tap("Pay $220");
    expect((await game(page)).card).toEqual({ balance: 0, due: 0, billed: 220 });
  });

  expect(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth), "sheet is wider than the phone").toBe(true);
  expect(problems).toEqual([]);
});
