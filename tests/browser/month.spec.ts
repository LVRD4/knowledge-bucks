import { expect, test, type Page } from "@playwright/test";

const game = (page: Page) => page.evaluate(() => window.town.G);

/** Starts a new game and stops at "How a month works". */
async function begin(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/play");
  const sheet = page.locator("#sheet");
  await sheet.getByRole("button", { name: "This is me" }).tap();
  await sheet.getByRole("button", { name: /^Gaming corner/ }).tap();
  await expect(sheet.locator("h2")).toHaveText("How a month works");
  return problems;
}

test("how a month works: a pretend month you play yourself, with no real money", async ({ page }) => {
  const problems = await begin(page), before = await game(page);
  const sheet = page.locator("#sheet"), says = sheet.locator(".bubble"), tap = (name: string) => sheet.getByRole("button", { name, exact: true }).tap();
  await expect(says).toContainText("pretend month");

  // The parcels and the big button both work a shift.
  await tap("Work shift 1");
  await tap("Work shift 3");
  await expect(sheet.locator(".sofar")).toHaveText("$620");
  await tap("Work a shift");
  await tap("Work a shift");
  await expect(says).toContainText("You earned $1,240");

  await tap("Pay the bills");
  await expect(sheet.locator(".sofar")).toHaveText("$390");
  await expect(sheet.locator(".bill.paid")).toHaveCount(4);
  await expect(says).toContainText("$390 is left");
  await tap("Next");
  await expect(says).toContainText("only when you say so");

  for (const [width, height] of [[844, 390], [320, 568], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    const spare = await page.evaluate(() => { const s = document.getElementById("sheet")!; return [innerWidth - document.documentElement.scrollWidth, s.clientHeight - s.scrollHeight]; });
    expect(spare, `nothing to scroll at ${width} by ${height}`).toEqual([0, 0]);
  }
  await tap("Go to work");
  await expect(sheet).toBeHidden();
  expect(await game(page)).toEqual(before);
  expect(problems).toEqual([]);
});

test("how a month works: it can be skipped, seen again from the notebook, and played with a keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await begin(page);
  const sheet = page.locator("#sheet");
  await sheet.getByRole("button", { name: "Skip" }).tap();
  await expect(sheet).toBeHidden();

  await page.getByRole("button", { name: "Notebook" }).tap();
  await sheet.getByRole("button", { name: "Show me" }).tap();
  await expect(sheet.locator("h2")).toHaveText("How a month works");
  // Four shifts, the bills, one more page, then back to the island.
  await sheet.getByRole("button", { name: "Work a shift" }).focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("Enter");
  await expect(sheet.locator(".bubble")).toContainText("only when you say so");
  await page.keyboard.press("Enter");
  await expect(sheet).toBeHidden();
});
