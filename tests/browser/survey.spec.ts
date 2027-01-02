import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame } from "../../packages/sim/src/index.ts";

const game = (page: Page) => page.evaluate(() => window.town.G);

/** Opens the questions from the notebook, in the month given. */
async function open(page: Page, month: number) {
  const g = { ...newGame(5, "gaming", content), month };
  await page.addInitScript((save) => {
    if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save);
  }, JSON.stringify({ g, u: { look: 0, view: "walk", x: 0, z: -3.2 }, m: g }));
  await page.goto("/play");
  await fromNotebook(page, "Help us make the game better", "Start");
}
async function fromNotebook(page: Page, row: string, button: string) {
  await page.getByRole("button", { name: "Notebook" }).tap();
  await page.locator("#sheet .row", { hasText: row }).getByRole("button", { name: button }).tap();
}

test("playtest questions: pick, type, go back, then read, copy and delete the answers", async ({ page, context, baseURL }) => {
  const problems: string[] = [], sent: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL });
  await open(page, 1);
  const before = await game(page);
  const sheet = page.locator("#sheet"), title = sheet.locator("h2"), box = sheet.getByRole("textbox");
  const tap = (name: string) => sheet.getByRole("button", { name, exact: true }).tap();
  // The browser may fetch the app's own icon at any time. Anything else would be the game calling out.
  page.on("request", (r) => { if (r.method() !== "GET" || !/^\/(apple-)?icon[\w-]*\.png$/.test(r.url().replace(baseURL!, "").split("?")[0]!)) sent.push(`${r.method()} ${r.url()}`); });

  await expect(sheet).toContainText("We are testing the game, not you");
  await tap("Start");
  await expect(sheet.locator(".who")).toHaveText("Question 1 of 9");
  await tap("Play another month");
  await tap("Next");
  await tap("Fishing");
  await tap("Back");
  await expect(sheet.getByRole("button", { name: "Play another month" })).toHaveAttribute("aria-pressed", "true");
  await tap("Next");
  await tap("Next");
  for (const q of ["like least", "not sure what to do", "to read"]) { await expect(title).toContainText(q); await tap("Skip"); }

  await test.step("a typed answer, with letters the game uses as keys", async () => {
    await expect(title).toContainText("What is the safety jar for?");
    await expect(sheet).toContainText("Please don't type names");
    await box.tap();
    await page.keyboard.type("when eggs break <b>big</b>");
    await expect(box).toHaveValue("when eggs break <b>big</b>");
    await page.keyboard.press("Tab");
    await expect(sheet.getByRole("button", { name: "Back" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(box).toBeFocused();
    for (const [width, height] of [[844, 390], [320, 568], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `fits at ${width}`).toBeLessThanOrEqual(0);
      await sheet.getByRole("button", { name: "Next" }).scrollIntoViewIfNeeded();
      await expect(sheet.getByRole("button", { name: "Next" })).toBeInViewport();
    }
    await tap("Next");
  });

  await tap("Put money in the bills jar");
  await tap("Next");
  await tap("Skip");
  await tap("Skip");
  await expect(title).toHaveText("Thank you!");
  await tap("See answers");
  await expect(sheet.locator("dd")).toHaveText(["Play another month", "Fishing", "No answer", "No answer", "No answer", "when eggs break <b>big</b>", "Put money in the bills jar", "No answer", "No answer"]);
  await expect(sheet.locator("dd b")).toHaveCount(0);
  await tap("Copy");
  await expect(page.locator("#toast")).toContainText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Put money in the bills jar (right)");
  await tap("Close");
  expect(await game(page)).toEqual(before);
  expect(sent, "nothing is sent").toEqual([]);

  await test.step("starting over for the next player keeps the answers", async () => {
    await fromNotebook(page, "New game", "Start over");
    await tap("Start over");
    await tap("This is me");
    await sheet.getByRole("button", { name: /^Gaming corner/ }).tap();
    await tap("Skip");
    await page.reload();
    await fromNotebook(page, "Help us make the game better", "Start");
    await tap("Start");
    await tap("I'm not sure");
    // Leaving halfway keeps what was already answered.
    await page.reload();
    await fromNotebook(page, "Answers on this device", "Look");
    await expect(sheet.locator("h3")).toHaveText(["Player 1, in month 1", "Player 2, in month 1"]);
  });

  await test.step("deleting asks first", async () => {
    await tap("Delete");
    await tap("Keep them");
    await expect(sheet.locator("h3")).toHaveCount(2);
    await tap("Delete");
    await tap("Delete");
    await expect(sheet).toBeHidden();
    await page.getByRole("button", { name: "Notebook" }).tap();
    await expect(sheet).not.toContainText("Answers on this device");
  });
  expect(problems).toEqual([]);
});

test("playtest questions: later months add borrowing and taxes, and skipping it all saves nothing", async ({ page }) => {
  await open(page, 4);
  const sheet = page.locator("#sheet"), tap = (name: string) => sheet.getByRole("button", { name, exact: true }).tap();
  await tap("Start");
  await expect(sheet.locator(".who")).toHaveText("Question 1 of 11");
  const asked: string[] = [];
  for (let i = 0; i < 11; i++) { asked.push((await sheet.locator("h2").textContent())!); await tap("Skip"); }
  expect(asked.join()).toContain("borrow $100");
  expect(asked.join()).toContain("earned $365");
  await tap("Back to the island");
  await page.getByRole("button", { name: "Notebook" }).tap();
  await expect(sheet).not.toContainText("Answers on this device");
});
