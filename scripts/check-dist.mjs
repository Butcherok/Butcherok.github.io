// Static checks of the built site in dist/: run after `astro build`.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { HtmlValidate } from "html-validate";

const DIST = "dist";
const ORIGIN = "https://butcherok.github.io";
/** Per-page budget for HTML + CSS + eagerly loaded images, bytes. */
const PAGE_BUDGET = 350 * 1024;
const IDENTIFYING = [/узн/i, /деснян/i, /zelenbud/i, /зеленбуд/i, /04589645/];
const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /mongodb(\+srv)?:\/\/[^\s"']+:[^\s"']+@/,
  /xox[baprs]-[A-Za-z0-9-]{10,}/,
];

// Other repos' GitHub Pages sites share this origin (e.g. /uzn-desna/); they are not in dist.
const PROJECT_SITES = [
  ...readFileSync("src/data/site.ts", "utf8").matchAll(
    /demo: "https:\/\/butcherok\.github\.io(\/[^"]+)"/g,
  ),
].map((m) => m[1]);

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const errors = [];
const fail = (file, msg) => errors.push(`${relative(DIST, file)}: ${msg}`);

/** Resolve a site path to a file in dist, the way GitHub Pages does. */
function resolveLocal(pathname) {
  const clean = decodeURIComponent(pathname.split("#")[0].split("?")[0]);
  const candidates = clean.endsWith("/")
    ? [join(DIST, clean, "index.html")]
    : [join(DIST, clean), join(DIST, clean, "index.html"), join(DIST, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

const validator = new HtmlValidate({
  extends: ["html-validate:recommended"],
  rules: {
    "no-trailing-whitespace": "off",
    "attribute-boolean-style": "off",
    "void-style": "off",
    "no-inline-style": "error",
    "require-sri": "off",
  },
});

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");

  const report = await validator.validateString(html, file);
  for (const r of report.results)
    for (const m of r.messages)
      fail(file, `html-validate ${m.ruleId}: ${m.message} (line ${m.line})`);

  if (/<script\b/i.test(html)) fail(file, "contains a <script> tag (site must ship zero JS)");
  if (/<style\b/i.test(html)) fail(file, "contains an inline <style> (CSP style-src 'self')");
  if (/\sstyle=/i.test(html)) fail(file, "contains a style attribute (CSP style-src 'self')");
  if (!/http-equiv="Content-Security-Policy"/.test(html)) fail(file, "missing CSP meta");
  if (!/<html lang="en"/.test(html)) fail(file, 'missing <html lang="en">');
  const is404 = file.endsWith("404.html");
  if (!is404 && !/<link rel="canonical" href="https:\/\/butcherok\.github\.io\//.test(html))
    fail(file, "missing canonical link");
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) fail(file, "missing description");
  if (is404 !== /name="robots" content="noindex/.test(html))
    fail(file, is404 ? "404 must be noindex" : "page must be indexable");
  if ((html.match(/<h1\b/g) ?? []).length !== 1) fail(file, "must have exactly one <h1>");

  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    for (const attr of ["alt=", "width=", "height="])
      if (!img.includes(attr)) fail(file, `<img> without ${attr} ${img.slice(0, 80)}`);
  }

  // Every referenced resource must be same-origin and exist; every internal link must resolve.
  const refs = [...html.matchAll(/\s(href|src|srcset)="([^"]+)"/g)];
  for (const [, attr, value] of refs) {
    const urls =
      attr === "srcset" ? value.split(",").map((s) => s.trim().split(/\s+/)[0]) : [value];
    for (const u of urls) {
      if (/^(mailto:|#)/.test(u)) continue;
      const url = new URL(u, ORIGIN);
      if (url.origin !== ORIGIN) {
        if (attr !== "href") fail(file, `third-party resource ${u}`);
        else if (url.protocol !== "https:") fail(file, `non-https link ${u}`);
        continue;
      }
      if (PROJECT_SITES.some((p) => url.pathname.startsWith(p))) continue;
      if (!resolveLocal(url.pathname)) fail(file, `broken internal ${attr} ${u}`);
    }
  }

  // Page weight: HTML + stylesheets + eager images (first srcset candidate ≈ what a phone loads).
  let weight = Buffer.byteLength(html);
  for (const [, href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g))
    weight += statSync(resolveLocal(href)).size;
  for (const img of html.match(/<img\b[^>]*loading="eager"[^>]*>/g) ?? []) {
    const src = img.match(/\ssrc="([^"]+)"/)?.[1];
    if (src) weight += statSync(resolveLocal(src)).size;
  }
  if (weight > PAGE_BUDGET) fail(file, `page weight ${weight} B over budget ${PAGE_BUDGET} B`);

  const text = html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
  for (const re of IDENTIFYING)
    if (re.test(text)) fail(file, `visible text names the enterprise (${re})`);
}

for (const file of files.filter((f) => /\.(html|css|xml|txt|svg|js)$/.test(f))) {
  const body = readFileSync(file, "utf8");
  for (const re of SECRET_PATTERNS) if (re.test(body)) fail(file, `looks like a secret (${re})`);
}

if (!existsSync(join(DIST, "404.html"))) errors.push("dist/404.html is missing");
const sitemap = readFileSync(join(DIST, "sitemap-0.xml"), "utf8");
if (sitemap.includes("404")) errors.push("sitemap lists the 404 page");
for (const page of ["/", "/about/", "/contact/", "/work/municipal-website/"])
  if (!sitemap.includes(`<loc>${ORIGIN}${page}</loc>`)) errors.push(`sitemap misses ${page}`);

if (errors.length) {
  console.error(`dist:check — ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`dist:check — ${htmlFiles.length} pages, ${files.length} files: OK`);
