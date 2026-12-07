// Viewport sweep: node tests/viewport/sweep.mjs [baseUrl] [outDir] [--widths 320,375] [--routes /,/products]
// Loads each public route at each width, waits past the first-load animation, scrolls to
// trigger reveals, reports horizontal overflow + console errors, and saves full-page screenshots.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const flag = (n) => { const i = argv.indexOf(n); return i > -1 ? argv[i + 1] : null; };
const pos = argv.filter((a, i) => !a.startsWith("--") && !argv[i - 1]?.startsWith("--"));
const base = pos[0] || "http://localhost:5199";
const out = pos[1] || "tests/viewport/out";
const widths = (flag("--widths") || "320,375,768,1024,1440,1920,2560").split(",").map(Number);
const routes = (flag("--routes") || "/,/about-us,/products,/quality-inspection,/contact-us,/gallery,/product-list,/product-details,/admin/login").split(",");

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let failures = 0;
for (const route of routes) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|GSI_LOGGER|googletagmanager/.test(m.text())) errors.push(m.text()); });
    await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForSelector("nav", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(3500);
    const scroller = (await page.$("#smooth-wrapper")) ? "smooth" : "window";
    await page.evaluate(async () => {
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y < h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
      if (window.smoother) window.smoother.scrollTo(0, false);
    });
    await page.waitForTimeout(1800);
    const res = await page.evaluate(() => {
      const de = document.documentElement;
      const vw = de.clientWidth;
      const bad = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > vw + 1 && getComputedStyle(el).position !== "fixed") {
          let p = el.parentElement, clipped = false;
          while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o !== "visible") { const pr = p.getBoundingClientRect(); if (pr.right <= vw + 1) { clipped = true; break; } } p = p.parentElement; }
          if (!clipped) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} r=${Math.round(r.right)}`);
        }
      }
      return { vw, scrollW: de.scrollWidth, bad: bad.slice(0, 4) };
    });
    const name = `${route === "/" ? "home" : route.replace(/\//g, "_")}-w${w}.png`;
    await page.screenshot({ path: path.join(out, name), fullPage: scroller === "window" });
    if (argv.includes("--tour")) {
      const total = await page.evaluate(() => (document.querySelector("#smooth-content") || document.documentElement).scrollHeight);
      for (let i = 1, y = 900; y < total && i <= 12; i++, y += 900) {
        await page.evaluate((yy) => (window.smoother ? window.smoother.scrollTo(yy, false) : window.scrollTo(0, yy)), y);
        await page.waitForTimeout(1600);
        await page.screenshot({ path: path.join(out, name.replace(".png", `-s${i}.png`)) });
      }
    }
    const fail = res.scrollW > res.vw + 1 || res.bad.length || errors.length;
    if (fail) failures++;
    console.log(`${fail ? "FAIL" : "ok  "} ${route} @${w} scrollW=${res.scrollW}${res.bad.length ? " overflow:" + res.bad.join("|") : ""}${errors.length ? " errors:" + errors.slice(0, 2).join(" ; ") : ""}`);
    await ctx.close();
  }
}
await browser.close();
console.log(failures ? `${failures} combos with issues` : "all clear");
process.exit(failures ? 1 : 0);
