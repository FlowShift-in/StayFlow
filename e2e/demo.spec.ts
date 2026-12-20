import { expect, test, type Page } from "@playwright/test";

const tile = (page: Page, room: string) => page.getByRole("main").getByRole("button", { name: new RegExp(`^${room}`) });

/** Fails the test on any script error or hydration warning. */
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("console", (message) => {
    if (message.type() === "error") throw new Error(`Console: ${message.text()}`);
  });
});

test("a walk-in stays, eats, pays and leaves", async ({ page }) => {
  await page.goto("/demo");
  await tile(page, "105").click();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Book this room" }).click();

  // A mistake is explained and nothing typed is lost.
  await drawer.getByLabel("Guest’s name").fill("Asha Verma");
  await drawer.getByRole("button", { name: "Book room 105" }).click();
  await expect(drawer.getByRole("alert")).toContainText("phone number");
  await expect(drawer.getByLabel("Guest’s name")).toHaveValue("Asha Verma");
  await drawer.getByRole("textbox", { name: "Phone" }).fill("0000000099");
  await drawer.getByRole("button", { name: "Book room 105" }).click();

  await drawer.getByLabel("Last 4 of the ID").fill("77a1");
  await drawer.getByRole("button", { name: "Check in" }).click();
  await drawer.getByText("Guest details").click();
  await expect(drawer.getByText("Aadhaar ending 77A1")).toBeVisible();

  // ₹1,200 and 5% GST, then ₹200 of food with its own GST.
  await expect(drawer.getByTestId("to-pay")).toHaveText("₹1,260");
  await drawer.getByRole("button", { name: "Add to bill" }).click();
  await drawer.getByRole("button", { name: "Add", exact: true }).click();
  await expect(drawer.getByRole("alert")).toContainText("Enter an amount");
  await drawer.getByLabel("Amount (₹)").filter({ visible: true }).fill("200");
  await drawer.getByRole("button", { name: "Add", exact: true }).click();
  await expect(drawer.getByTestId("to-pay")).toHaveText("₹1,470");
  await expect(drawer.getByRole("alert")).toBeHidden();

  // One tap takes the money and closes the bill.
  await drawer.getByRole("button", { name: "Check out" }).click();
  await drawer.getByRole("button", { name: "Cash" }).click();
  await expect(drawer.getByText("Asha Verma has checked out")).toBeVisible();
  await expect(drawer.getByText("SF-0142")).toBeVisible();

  // The work survives a reload, the room waits for cleaning and the cash is counted once.
  await page.reload();
  await expect(tile(page, "105")).toContainText("Cleaning");
  await page.getByRole("link", { name: "Money" }).click();
  await expect(page.getByText("Checked out Asha Verma from room 105, bill SF-0142")).toBeVisible();
  const cash = Number((await page.getByTestId("cash-expected").innerText()).replace(/[₹,]/g, ""));
  const counted = page.getByLabel("Count it and type what you have (₹)");
  await counted.fill(String(cash - 50));
  await expect(page.getByText("₹50 is missing")).toBeVisible();
  await counted.fill(String(cash));
  await expect(page.getByText("The cash is right")).toBeVisible();
});

test("the guide teaches the whole day, step by step", async ({ page }) => {
  await page.goto("/demo");
  const guide = page.getByRole("region", { name: "Learn StayFlow" });
  const drawer = page.getByRole("dialog");
  const next = async (title: string) => {
    await expect(guide.getByRole("heading", { name: title })).toBeVisible();
    await guide.getByRole("button", { name: "Show me" }).click();
  };

  await next("Check in a guest");
  await drawer.getByLabel("Last 4 of the ID").fill("1234");
  await drawer.getByRole("button", { name: "Check in" }).click();
  await drawer.getByRole("button", { name: "Close" }).click();

  await next("Add tea to the bill");
  await drawer.getByRole("button", { name: "Add to bill" }).click();
  await drawer.getByLabel("Amount (₹)").filter({ visible: true }).fill("40");
  await drawer.getByRole("button", { name: "Add", exact: true }).click();
  await drawer.getByRole("button", { name: "Close" }).click();

  await next("Check out a guest");
  await drawer.getByRole("button", { name: "UPI" }).click();
  await drawer.getByRole("button", { name: "Close" }).click();

  await next("Mark the room clean");
  await drawer.getByRole("button", { name: "Mark clean" }).click();
  await drawer.getByRole("button", { name: "Close" }).click();

  await expect(guide.getByRole("heading", { name: "You know StayFlow now" })).toBeVisible();
  await guide.getByRole("button", { name: "Close" }).click();
  await expect(guide).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Show me how it works" })).toBeVisible();
});

test("a guest who paid too much gets it back at check-out", async ({ page }) => {
  await page.goto("/demo");
  await tile(page, "204").click();
  const drawer = page.getByRole("dialog");
  await drawer.getByText("Take some money now").click();
  await drawer.getByLabel("Amount (₹)").filter({ visible: true }).fill("20000");
  await drawer.getByRole("button", { name: "Save payment" }).click();
  await expect(drawer.getByText("To give back")).toBeVisible();
  await drawer.getByRole("button", { name: "Check out" }).click();
  await drawer.getByRole("button", { name: "Cash" }).click();
  await expect(drawer.getByText("Daniel Weber has checked out")).toBeVisible();
});

test("a taken room is not offered and the demo can start again", async ({ page }) => {
  await page.goto("/demo/bookings");
  await page.getByRole("button", { name: "New booking" }).click();
  const options = await page.getByRole("dialog").getByLabel("Room").locator("option").allInnerTexts();
  const offered = options.map((text) => text.slice(0, 3));
  expect(offered).toContain("105");
  for (const taken of ["101", "104", "203", "302"]) expect(offered).not.toContain(taken);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.goto("/demo");
  await page.getByRole("button", { name: "Mark clean Room 103" }).click();
  await expect(tile(page, "103")).toContainText("Free");
  await page.getByRole("button", { name: "Start again" }).filter({ visible: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start again" }).click();
  await expect(tile(page, "103")).toContainText("Cleaning");
});

test("the register downloads for Excel", async ({ page }) => {
  await page.goto("/demo/register");
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download for Excel" }).click();
  expect((await waiting).suggestedFilename()).toMatch(/^guest-register-\d{4}-\d{2}-\d{2}\.csv$/);
});

test("every website page opens without sideways scrolling", async ({ page }) => {
  for (const path of ["/", "/features", "/pricing", "/contact", "/terms", "/privacy", "/refund", "/demo", "/demo/bookings", "/demo/register", "/demo/day"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra, path).toBeLessThanOrEqual(0);
  }
});

test("the 3D hotel tells its story as the page scrolls", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".tour[data-ready]")).toBeVisible({ timeout: 15_000 });
  const scrollTo = (part: number) =>
    page.evaluate((p) => {
      const tour = document.querySelector<HTMLElement>(".tour")!;
      window.scrollTo({ top: (tour.offsetHeight - tour.firstElementChild!.clientHeight) * p, behavior: "instant" });
    }, part);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const [part, title] of [[2, "Take a booking"], [4, "The bill is ready"], [7, "Now it is in your hand"]] as const) {
    await scrollTo(part / 7);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
  }
});

test("a visitor who asked for less motion gets pictures and all the words", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('.tour[data-mode="still"]')).toBeVisible();
  for (const title of ["See every room", "Give the key", "Count the day’s money"]) {
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await expect(page.locator(".tour canvas")).toBeHidden();
});

test("a computer without 3D still gets the whole story", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith("webgl") ? null : Reflect.apply(original, this, [kind, ...rest]);
    } as typeof original;
  });
  page.removeAllListeners("console"); // three.js reports the missing 3D support there
  await page.goto("/");
  await expect(page.locator('.tour[data-mode="still"]')).toBeVisible();
  await expect(page.getByRole("heading", { name: "The bill is ready" })).toBeVisible();
});

test("the contact form writes a message to copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Ravi");
  await page.getByLabel("Hotel name").fill("Lake Lodge");
  await page.getByLabel("Town").fill("Udaipur");
  await page.getByLabel("Number of rooms").fill("14");
  await page.getByRole("button", { name: "Copy message" }).click();
  await expect(page.getByText("I am Ravi from Lake Lodge, Udaipur.")).toBeVisible();
});

test("the Open button never covers the room number", async ({ page }) => {
  await page.goto("/demo/bookings");
  const row = page.getByRole("main").getByRole("listitem").first();
  const room = (await row.locator("span").first().boundingBox())!;
  const open = (await row.getByRole("button", { name: "Open" }).boundingBox())!;
  expect(open.x).toBeGreaterThan(room.x + room.width);
});

test("the whole price table is readable on the pricing page", async ({ page }) => {
  await page.goto("/pricing");
  const width = page.viewportSize()!.width;
  for (const cell of await page.locator("table th, table td").all()) {
    const fits = await cell.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    expect(fits, await cell.innerText()).toBe(true);
    const box = (await cell.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
});
