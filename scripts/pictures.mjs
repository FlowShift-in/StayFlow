// Takes the still pictures of the 3D hotel used when a visitor has asked for less
// motion, when 3D cannot run, and while it loads.
// Run `npm run build && npm start -- -p 3100` first, then `npm run pictures`.
import { chromium } from "@playwright/test";
import sharp from "sharp";

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
await page.goto(process.argv[2] ?? "http://localhost:3100");
await page.waitForSelector(".tour[data-ready]");
await page.addStyleTag({ content: ".tour-words, header { visibility: hidden !important; } .tour canvas { transition: none !important; }" });

const last = (await page.locator("[data-chapter]").count()) - 1;
for (let i = 0; i <= last; i++) {
  await page.evaluate((part) => {
    const tour = document.querySelector(".tour");
    const room = tour.offsetHeight - tour.firstElementChild.clientHeight;
    scrollTo({ top: room * part, behavior: "instant" });
  }, i / last);
  await page.waitForTimeout(1600);
  const shot = await page.screenshot({ clip: { x: 680, y: 72, width: 1020, height: 928 } });
  await sharp(shot).webp({ quality: 82 }).toFile(`src/pictures/tour-${i}.webp`);
}
await browser.close();
