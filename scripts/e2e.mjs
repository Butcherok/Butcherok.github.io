// Browser checks of the built site: layout overflow, accessibility (axe-core),
// keyboard access, touch targets and the 404 page, in light and dark themes.
// Uses Playwright's Chromium, or the browser at CHROME_PATH if set.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const DIST = "dist";
const PAGES = ["/", "/about/", "/contact/", "/work/municipal-website/", "/missing-page/"];
const WIDTHS = [320, 360, 390, 600, 768, 1024, 1280, 1440, 1920];
const SCHEMES = ["light", "dark"];
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".txt": "text/plain",
};

// Minimal static server that mimics GitHub Pages: directory index and custom 404.
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  let file = join(DIST, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) {
    res.writeHead(404, { "content-type": TYPES[".html"] });
    res.end(readFileSync(join(DIST, "404.html")));
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
const errors = [];
let checks = 0;

for (const scheme of SCHEMES) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: scheme,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
    page.on("pageerror", (e) => consoleErrors.push(String(e)));

    for (const path of PAGES) {
      const where = `${path} @${width}px ${scheme}`;
      consoleErrors.length = 0;
      const resp = await page.goto(base + path, { waitUntil: "load" });
      const expected = path === "/missing-page/" ? 404 : 200;
      if (resp?.status() !== expected) errors.push(`${where}: status ${resp?.status()}`);

      // No horizontal scroll at any width.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) errors.push(`${where}: horizontal overflow ${overflow}px`);

      // Images loaded (no broken src).
      const broken = await page.evaluate(() =>
        [...document.images]
          .filter((i) => i.loading !== "lazy" && (!i.complete || i.naturalWidth === 0))
          .map((i) => i.currentSrc || i.src),
      );
      if (broken.length) errors.push(`${where}: broken images ${broken.join(", ")}`);

      // Touch targets: every visible link at least 24×24 CSS px (WCAG 2.2 AA 2.5.8);
      // inline links inside running text are exempt by the criterion.
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("a")]
          .filter((a) => !a.closest("p.prose, .prose p, .prose li") && a.offsetParent)
          .map((a) => ({ t: a.textContent?.trim(), r: a.getBoundingClientRect() }))
          .filter(({ r }) => r.width < 24 || r.height < 24)
          .map(({ t, r }) => `${t} ${Math.round(r.width)}×${Math.round(r.height)}`),
      );
      if (small.length) errors.push(`${where}: small targets ${small.join("; ")}`);

      // Full axe-core WCAG 2.x A/AA scan at two representative widths.
      if (width === 390 || width === 1280) {
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        for (const v of result.violations)
          errors.push(`${where}: axe ${v.id} — ${v.help} (${v.nodes.length} node(s))`);
        checks += 1;
      }
      // The 404 document itself logs one expected "Failed to load resource" line.
      const unexpected = consoleErrors.filter(
        (e) => !(path === "/missing-page/" && /status of 404/.test(e)),
      );
      if (unexpected.length) errors.push(`${where}: console ${unexpected.join(" | ")}`);
      checks += 1;
    }

    // Keyboard: first Tab lands on a visible skip link that moves focus to main.
    if (width === 390 || width === 1280) {
      await page.goto(base + "/");
      await page.keyboard.press("Tab");
      const first = await page.evaluate(() => {
        const el = document.activeElement;
        const r = el?.getBoundingClientRect();
        const style = el ? getComputedStyle(el) : null;
        return {
          text: el?.textContent?.trim(),
          visible: !!r && r.top >= 0 && r.bottom <= innerHeight && r.width > 0,
          outline: style?.outlineStyle,
        };
      });
      if (first.text !== "Skip to content" || !first.visible)
        errors.push(`keyboard @${width}px ${scheme}: first Tab → ${JSON.stringify(first)}`);
      if (first.outline === "none")
        errors.push(`keyboard @${width}px ${scheme}: no visible focus outline`);
      await page.keyboard.press("Enter");
      if (!page.url().endsWith("#main")) errors.push(`keyboard: skip link did not jump to #main`);

      // Every interactive element reachable by Tab shows a focus outline.
      await page.goto(base + "/");
      const count = await page.locator("a[href]").count();
      for (let i = 0; i < count; i += 1) {
        await page.keyboard.press("Tab");
        const ok = await page.evaluate(() => {
          const el = document.activeElement;
          return !el || el === document.body || getComputedStyle(el).outlineStyle !== "none";
        });
        if (!ok) errors.push(`keyboard @${width}px ${scheme}: element ${i + 1} has no outline`);
      }
    }

    await context.close();
  }
}

await browser.close();
server.close();

if (errors.length) {
  console.error(`e2e — ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `e2e — ${checks} page checks across ${WIDTHS.length} widths × ${SCHEMES.length} themes: OK`,
);
