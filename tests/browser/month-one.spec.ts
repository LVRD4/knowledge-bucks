import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import type { GameState } from "../../packages/sim/src/types.ts";

declare global {
  interface Window {
    /** Set by packages/game. Tests read it, and tap to play. */
    town: { readonly G: GameState; readonly U: { x: number; z: number } };
  }
}

const game = (page: Page) => page.evaluate(() => window.town.G);
const usd = (n: number) => "$" + n.toLocaleString("en-US");

/** Taps a place on the map, waits for the walk, then uses the action button. */
async function goTo(page: Page, place: string, action: string) {
  await page.locator("#labels button", { hasText: place }).tap();
  const act = page.locator("#act");
  await expect(act).toHaveText(action, { timeout: 30_000 });
  await act.tap();
}

/** Sends every parcel down the right chute, the way the labels say. */
async function sortParcels(page: Page) {
  const count = page.locator("#sn");
  for (let n = 1; n <= 14; n++) {
    await expect(count).toHaveText(String(n));
    const parcel = page.locator(".parcel");
    const torn = await parcel.evaluate((el) => el.classList.contains("torn"));
    const sign = await parcel.textContent();
    await page.locator(".chutes button", { hasText: torn ? "Damaged" : sign! }).tap();
  }
}

test("a player can finish month 1 on a phone", async ({ page, baseURL }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  page.on("request", (r) => {
    if (r.url().startsWith("http") && !r.url().startsWith(baseURL!)) problems.push(`Outside call: ${r.url()}`);
  });
  const sheet = page.locator("#sheet");
  const title = sheet.locator("h2");
  const tap = (name: string | RegExp) => sheet.getByRole("button", { name }).tap();

  await test.step("start a game", async () => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/play$/);
    await expect(title).toHaveText("Who are you?");
    await tap("This is me");
    await expect(title).toHaveText("What do you want to build?");
    await tap(/^Gaming corner/);
    for (let shift = 1; shift <= 4; shift++) await tap("Work a shift");
    await tap("Pay the bills");
    await tap("Next");
    await tap("Go to work");
    await expect(sheet).toBeHidden();
    await page.getByRole("button", { name: "God view" }).tap();
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Zoom out" }).tap();
  });

  await test.step("work four shifts", async () => {
    for (let shift = 1; shift <= 4; shift++) {
      const before = await game(page);
      await goTo(page, "Parcel depot", "Work");
      if (shift === 1) {
        await tap(/^Sort parcels/);
        await sortParcels(page);
        await expect(sheet).toContainText("14 of 14 parcels sorted correctly");
        await tap("Done");
        expect((await game(page)).cash).toBe(before.cash + 330);
      } else {
        await tap(/^Deliver a parcel/);
        await goTo(page, "Deliver here", "Deliver");
        const paid = (await game(page)).cash - before.cash;
        expect([290, 310, 330]).toContain(paid);
      }
      expect((await game(page)).shiftsLeft).toBe(4 - shift);

      if (shift === 1) {
        await expect(title).toHaveText("You got paid!");
        await sheet.locator("[data-jar=bills]").tap();
        expect((await game(page)).jars.bills).toBe(100);
        await tap("Done");
      }
      if ((await game(page)).event) {
        // By name, because the order changes from game to game.
        await sheet.getByRole("button", { name: content.events[(await game(page)).event!]!.choices[0]!.label, exact: true }).tap();
        await tap("OK");
        expect((await game(page)).event).toBeNull();
      }
      await expect(sheet).toBeHidden();
    }
  });

  await test.step("set the bill money aside", async () => {
    await page.locator("#money").tap();
    await tap("Fill bills first");
    await tap("Done");
    const { cash, jars } = await game(page);
    expect(jars.bills).toBeGreaterThanOrEqual(850);
    await expect(page.locator("#mcash")).toHaveText(usd(cash));
    await expect(page.locator("#mbills")).toHaveText(usd(jars.bills));
  });

  await test.step("the game is still there after a reload", async () => {
    const before = await game(page);
    await page.reload();
    await expect(page.locator("#mcash")).toHaveText(usd(before.cash));
    expect(await game(page)).toEqual(before);
  });

  await test.step("end the month", async () => {
    await page.getByRole("button", { name: "End month 1" }).tap();
    await expect(title).toHaveText("End month 1?");
    await tap("End month");
    await expect(title).toHaveText("End of month 1");
    await tap("Next");
    await expect(title).toHaveText("Month 1 is done");
    await expect(sheet).toContainText("Every bill was paid from money you had ready.");
    const soon = sheet.locator(".soon");
    await expect(soon).toContainText("Coming up");
    await expect(soon.locator("li")).toHaveText(["Your goal jar needs $90 more for the beanbag.", /^Month 3: The bank starts making loans/]);
    await tap("Start month 2");
    const after = await game(page);
    expect([after.month, after.shiftsLeft, after.owed]).toEqual([2, 4, 0]);
  });

  expect(await page.evaluate(() => document.documentElement.scrollWidth), "page is wider than the phone").toBeLessThanOrEqual(390);
  expect(problems).toEqual([]);
});
