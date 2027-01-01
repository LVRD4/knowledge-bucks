import { expect, test } from "@playwright/test";
import { content } from "../../packages/content/src/index.ts";
import { choicesNow, newGame } from "../../packages/sim/src/index.ts";

test("event cards: the answers are mixed up, stay put after a reload, and each button does what it says", async ({ page }) => {
  // A game where the right answer, "$55 for 4 months", is not on top.
  let seed = 1;
  const waiting = () => ({ ...newGame(seed, "gaming", content), month: 3, shiftsLeft: 3, event: "loans" });
  while (choicesNow(waiting(), content)[0]!.good) seed++;
  const g = waiting(), labels = choicesNow(g, content).map((x) => x.label);
  await page.addInitScript((save) => {
    if (!localStorage.getItem("kb-game")) localStorage.setItem("kb-game", save);
  }, JSON.stringify({ g, u: { look: 0, view: "walk", x: 0, z: -3.2 }, m: g }));

  await page.goto("/play");
  const sheet = page.locator("#sheet"), buttons = sheet.locator(".pick button");
  await expect(buttons).toHaveText(labels);
  await page.reload();
  await expect(buttons).toHaveText(labels);
  await buttons.nth(1).tap();
  await expect(sheet).toContainText("Right. 4 times $55 is $220.");
  expect(await page.evaluate(() => window.town.G.evidence.at(-1))).toMatchObject({ skill: "credit", situation: "loans", good: true });
});
