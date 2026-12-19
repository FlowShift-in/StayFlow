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
  await drawer.getByRole("button", { name: "Give this room" }).click();

  // A mistake is explained and nothing typed is lost.
  await drawer.getByLabel("Guest’s name").fill("Asha Verma");
  await drawer.getByRole("button", { name: "Book room 105" }).click();
  await expect(drawer.getByRole("alert")).toContainText("phone number");
  await expect(drawer.getByLabel("Guest’s name")).toHaveValue("Asha Verma");
  await drawer.getByRole("textbox", { name: "Phone" }).fill("0000000099");
  await drawer.getByRole("button", { name: "Book room 105" }).click();

  await drawer.getByLabel("Last 4 characters only").fill("77a1");
  await drawer.getByRole("button", { name: "Check in and give the key" }).click();
  await expect(drawer.getByText("Aadhaar ending 77A1")).toBeVisible();

  const addToBill = drawer.locator("form", { hasText: "Add to the bill" });
  await addToBill.getByLabel("Amount (₹)").fill("200");
  await addToBill.getByRole("button", { name: "Add" }).click();
  await expect(drawer.getByRole("button", { name: /^Check out/ })).toBeDisabled();
  const payment = drawer.locator("form", { hasText: "Take payment" });
  await expect(payment.getByLabel("Amount (₹)")).toHaveValue("1470");
  await payment.getByRole("button", { name: "Take" }).click();
  await drawer.getByRole("button", { name: "Check out" }).click();
  await expect(drawer.getByText("SF-0142")).toBeVisible();

  // The work survives a reload, the room waits for cleaning and the cash is counted once.
  await page.reload();
  await expect(tile(page, "105")).toContainText("Cleaning");
  await page.getByRole("link", { name: "Day report" }).click();
  await expect(page.getByText("Checked out Asha Verma from room 105, bill SF-0142")).toBeVisible();
  const expected = page.locator("div", { has: page.getByText("Should be in the drawer", { exact: true }) }).last();
  const cash = (await expected.locator("dd").innerText()).replace(/[₹,]/g, "");
  await page.getByLabel("Cash you counted (₹)").fill(String(Number(cash) - 50));
  await expect(page.getByText("₹50 short")).toBeVisible();
});

test("a taken room is not offered and the demo can start again", async ({ page }) => {
  await page.goto("/demo/bookings");
  await page.getByRole("button", { name: "New booking" }).click();
  const options = await page.getByRole("dialog").getByLabel(/^Room/).locator("option").allInnerTexts();
  const offered = options.map((text) => text.slice(0, 3));
  expect(offered).toContain("105");
  for (const taken of ["101", "104", "203", "302"]) expect(offered).not.toContain(taken);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.goto("/demo");
  await tile(page, "103").click();
  await page.getByRole("button", { name: "Cleaned, room is ready" }).click();
  await page.getByRole("button", { name: "Close" }).click();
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
  for (const path of ["/", "/features", "/pricing", "/contact", "/terms", "/privacy", "/refund", "/demo", "/demo/day"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1"), path).toHaveCount(1);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra, path).toBeLessThanOrEqual(0);
  }
});

test("the key board counts rooms and money", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Room 101 is free. Give the key" }).click();
  await expect(page.getByText("4 of 12 rooms given")).toBeVisible();
  await expect(page.getByText("₹6,000 tonight")).toBeVisible();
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
