import { expect, test } from "@playwright/test";

test("the game can be installed and opens with no internet", async ({ page, context }) => {
  await page.goto("/play");
  const title = page.locator("#sheet h2");
  await expect(title).toHaveText("Who are you?");

  await test.step("a phone can install it", async () => {
    const link = await page.locator('link[rel="manifest"]').getAttribute("href");
    const manifest = await (await page.request.get(link!)).json();
    expect(manifest).toMatchObject({ start_url: "/play", display: "standalone" });
    for (const icon of manifest.icons) expect((await page.request.get(icon.src)).ok(), icon.src).toBe(true);
  });

  await page.locator("#sheet").getByRole("button", { name: "This is me" }).tap();
  await page.locator("#sheet .pick button").first().tap();
  await page.locator("#sheet").getByRole("button", { name: "Go to work" }).tap();

  // Kept once the whole game has loaded, a moment after it starts.
  await expect.poll(() => page.evaluate(async () => !!(await caches.match("/play"))), { timeout: 30_000 }).toBe(true);
  await context.setOffline(true);
  await page.reload();

  await test.step("the saved game opens and plays offline", async () => {
    await expect(page.locator("#goal")).toContainText("Saving for");
    await page.locator("#money").tap();
    await page.locator("#sheet").getByRole("button", { name: "Fill bills first" }).tap();
    await expect(page.locator("#mbills")).toHaveText("$300");
    expect(await page.evaluate(() => document.fonts.check("500 16px " + getComputedStyle(document.body).fontFamily.split(",")[0]))).toBe(true);
  });

  await test.step("nothing but the game is kept", async () => {
    const kept = await page.evaluate(async () => (await (await caches.open("kb-play-v1")).keys()).map((r) => new URL(r.url).pathname));
    expect(kept.filter((p) => p !== "/play" && !p.startsWith("/_next/static/"))).toEqual([]);
  });
});
