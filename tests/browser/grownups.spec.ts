import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame, type Evidence, type GameState } from "../../packages/sim/src/index.ts";

async function open(page: Page, change: Partial<GameState>) {
  const g = { ...newGame(5, "gaming", content), ...change };
  await page.addInitScript((save) => {
    if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save);
  }, JSON.stringify({ g, u: { look: 0, view: "walk", x: 0, z: -3.2 }, m: g }));
  await page.goto("/play");
  await page.getByRole("button", { name: "Notebook" }).tap();
  await page.locator("#sheet .row", { hasText: "For grown-ups" }).getByRole("button", { name: "Open" }).tap();
}

test("for grown-ups: shows what to talk about, what is going well, and changes nothing", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  const e = (skill: Evidence["skill"], situation: string, month: number, good: boolean) => ({ skill, situation, month, good });
  await open(page, { month: 5, owed: 120, evidence: [
    e("value", "snacks", 1, true), e("budget", "a normal month", 1, true),
    e("value", "scam", 3, true), e("budget", "a normal month", 2, true),
    e("credit", "loans", 3, false), e("budget", "a month with extra bills", 3, false),
    e("value", "later", 4, true), e("credit", "paying a loan on time", 4, false), e("budget", "a normal month", 4, true),
  ] });
  const before = await page.evaluate(() => window.town.G), sheet = page.locator("#sheet"), group = (id: string) => sheet.locator(`[data-group=${id}]`);

  await expect(sheet.locator(".row", { hasText: "Months with every bill paid" })).toContainText("3 of 4");
  await expect(sheet.locator(".row", { hasText: "Owed" })).toContainText("$120");
  await expect(sheet.locator("h3")).toHaveText(["Worth talking about", "Still practicing", "Learned", "Not come up yet"]);
  await expect(group("talk")).toContainText("Borrowing wisely");
  await expect(group("talk").locator("li")).toHaveText(["Month 4: Had a loan, and the month ended short.", "Month 3: \"Which loan costs less?\": picked the weaker answer."]);
  await expect(group("talk")).toContainText("Ask at home: What have we borrowed money for?");
  await expect(group("learned")).toContainText("Judging a deal");
  await expect(group("later")).toContainText("Investing");
  for (const [width, height] of [[844, 390], [320, 568], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => { const s = document.getElementById("sheet")!; return Math.max(s.scrollWidth - s.clientWidth, document.documentElement.scrollWidth - innerWidth); }), `fits at ${width}`).toBeLessThanOrEqual(0);
  }
  await page.screenshot({ path: test.info().outputPath("grownups.png") });
  await sheet.getByRole("button", { name: "Close" }).tap();
  await expect(sheet).toBeHidden();
  expect(await page.evaluate(() => window.town.G)).toEqual(before);
  expect(problems).toEqual([]);
});

test("for grown-ups: a new game says there is nothing to show yet", async ({ page }) => {
  await open(page, {});
  await expect(page.locator("#sheet")).toContainText("Nothing to show yet");
  await expect(page.locator("#sheet [data-group]")).toHaveCount(0);
});
