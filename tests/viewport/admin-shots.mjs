// Layout-only admin screenshots with a MOCKED session (no real login).
// node tests/viewport/admin-shots.mjs [baseUrl] [outDir] [--widths 375,1440] [--routes /admin/home,...]
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
const argv = process.argv.slice(2);
const flag = (n) => { const i = argv.indexOf(n); return i > -1 ? argv[i + 1] : null; };
const pos = argv.filter((a, i) => !a.startsWith("--") && !argv[i - 1]?.startsWith("--"));
const base = pos[0] || "http://localhost:5199";
const out = pos[1] || "tests/viewport/out-admin";
const widths = (flag("--widths") || "375,1024,1440").split(",").map(Number);
const routes = (flag("--routes") || "/admin/home,/admin/materials,/admin/regions,/admin/manufacturing-capabilities,/admin/expertise-leadership,/admin/success-stories,/admin/inspection-equipment,/admin/aboutus,/admin/infrastructure,/admin/category,/admin/inquiry,/admin/client-review,/admin/product,/admin/contact-info,/admin/manufacturing-facalities,/admin/profile-downloads").split(",");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let bad = 0;
for (const route of routes) for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.dismiss());
  await page.route("**/api/auth/me", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ email: "mock@local" }) }));
  await page.route("**/api/**", async (r) => {
    if (r.request().url().includes("/auth/me")) return r.fallback();
    try { const resp = await r.fetch(); if ([401, 403].includes(resp.status())) return r.fulfill({ status: 200, contentType: "application/json", body: "[]" }); return r.fulfill({ response: resp }); }
    catch { return r.fulfill({ status: 200, contentType: "application/json", body: "[]" }); }
  });
  await page.goto(base + route, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth, url: location.pathname }));
  const name = route.replace(/\//g, "_") + `-w${w}.png`;
  await page.screenshot({ path: path.join(out, name), fullPage: true });
  const fail = m.sw > m.vw + 1 || errors.length || m.url !== route;
  if (fail) bad++;
  console.log(`${fail ? "FAIL" : "ok  "} ${route} @${w} sw=${m.sw}${m.url !== route ? " redirected->" + m.url : ""}${errors.length ? " err:" + errors[0] : ""}`);
  await ctx.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
