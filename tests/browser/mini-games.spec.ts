import { expect, test, type Page } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { newGame } from "../../packages/sim/src/index.ts";

const game = (page: Page) => page.evaluate(() => window.town.G);
const PLACES = {
  bank: { x: -13, z: 25.8, act: "Go to the bank", title: "Bank", game: "Debt Drag", id: "debt-drag" },
  market: { x: 7.7, z: -2.4, act: "Market stand", title: "Market stand", game: "Unit Price Slice", id: "unit-price-slice" },
} as const;

// Each test plays a whole round, so they run side by side.
test.describe.configure({ mode: "parallel" });

/** Opens a month 2 save, standing at the bank or the market. */
async function open(page: Page, place: keyof typeof PLACES) {
  const { x, z, act, title } = PLACES[place], g = { ...newGame(5, "gaming", content), month: 2 };
  await page.addInitScript((save) => {
    if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save);
  }, JSON.stringify({ g, u: { look: 1, view: "walk", x, z }, m: g }));
  await page.goto("/play");
  await expect(page.locator("#act")).toHaveText(act);
  await page.locator("#act").tap();
  await expect(page.locator("#sheet h2")).toHaveText(title);
}

for (const place of ["bank", "market"] as const) {
  const { game: name, id, title } = PLACES[place];

  test(`${name} plays at the ${place}, keeps your stars and never touches money`, async ({ page, baseURL }) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
    page.on("request", (r) => { if (r.url().startsWith("http") && !r.url().startsWith(baseURL!)) problems.push(`Outside call: ${r.url()}`); });
    await open(page, place);
    const before = await game(page), sheet = page.locator("#sheet"), mini = page.locator("#mini");
    const card = sheet.locator(".mini"), start = () => sheet.getByRole("button", { name: `Play ${name}` }).tap();
    await expect(card).toContainText("Not played yet");

    await test.step("leave before starting, and from the pause menu", async () => {
      await start();
      await expect(mini.locator("h1")).toHaveText(name);
      await expect(mini).toContainText("not your own");
      await mini.getByRole("button", { name: "Leave" }).tap();
      await expect(mini).toHaveCount(0);
      await expect(sheet.locator("h2")).toHaveText(title);
      await start();
      await mini.locator("canvas").tap({ position: { x: 195, y: 700 } });
      await mini.getByRole("button", { name: "Pause" }).tap();
      await mini.getByRole("button", { name: "Leave" }).tap();
      await expect(mini).toHaveCount(0);
      await expect(card).toContainText("Not played yet");
    });

    await test.step("keys play the mini game, not the island", async () => {
      await start();
      const at = await page.evaluate(() => [window.town.U.x, window.town.U.z, document.querySelector("#vgod")!.getAttribute("aria-pressed")]);
      await page.keyboard.press("g");
      await page.keyboard.down("w"); await page.waitForTimeout(400); await page.keyboard.up("w");
      expect(await page.evaluate(() => [window.town.U.x, window.town.U.z, document.querySelector("#vgod")!.getAttribute("aria-pressed")])).toEqual(at);
    });

    await test.step("a round to the end", async () => {
      await mini.locator("canvas").tap({ position: { x: 195, y: 700 } });
      // Every frame counts as 50 ms, the longest step the game takes. So the whole round runs, only sooner. Space is pressed about once a beat.
      await page.evaluate(() => {
        const real = window.requestAnimationFrame.bind(window), quick = new MessageChannel(), waiting: FrameRequestCallback[] = [];
        const space = (type: string) => window.dispatchEvent(new KeyboardEvent(type, { code: "Space", key: " " }));
        let now = performance.now(), n = 0;
        quick.port1.onmessage = () => { now += 50; if (++n % 10 === 0) { space("keydown"); space("keyup"); } waiting.shift()?.(now); };
        window.requestAnimationFrame = (f) => {
          if (!document.getElementById("mini")) return real(f);
          waiting.push(f); quick.port2.postMessage(0); return 0;
        };
      });
      const done = mini.getByRole("button", { name: "Done" });
      await expect(done).toBeEnabled({ timeout: 240_000 });
      await done.tap();
      await expect(mini).toHaveCount(0);
      await expect(card).toContainText(/Best score \d+/);
    });

    await test.step("the island runs again, and the money is the same", async () => {
      await sheet.getByRole("button", { name: /^(Done|OK)$/ }).tap();
      await expect(sheet).toBeHidden();
      expect(await game(page)).toEqual(before);
    });

    await test.step("the best score is still there after a reload", async () => {
      await page.reload();
      expect(await page.evaluate((k) => typeof (window.town.U as unknown as { mini: Record<string, { score: number }> }).mini[k].score, id)).toBe("number");
      await page.locator("#act").tap();
      await expect(card).toContainText(/Best score \d+/);
    });
    expect(problems).toEqual([]);
  });
}

test("the mini games wait for month 2", async ({ page }) => {
  const g = newGame(5, "gaming", content);
  await page.addInitScript((save) => localStorage.setItem("kb-game", save), JSON.stringify({ g, u: { look: 1, view: "walk", x: -13, z: 25.8 }, m: g }));
  await page.goto("/play");
  await expect(page.locator("#act")).toHaveText("Opens in month 2");
  await page.locator("#act").tap();
  await expect(page.locator("#sheet")).toBeHidden();
});
