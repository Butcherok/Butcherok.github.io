import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { about, profile, projects, stack } from "../src/data/site";

/** Words that would identify the enterprise; the case study must stay anonymous. */
const IDENTIFYING = [/узн/i, /деснян/i, /desn/i, /zelenbud/i, /зеленбуд/i, /04589645/];

function textFields(value: unknown, key = ""): string[] {
  if (typeof value === "string") {
    return ["demo", "repo", "href", "siteUrl", "base", "github", "linkedin", "cv"].includes(key)
      ? []
      : [value];
  }
  if (Array.isArray(value)) return value.flatMap((v) => textFields(v, key));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => textFields(v, k));
  }
  return [];
}

describe("projects", () => {
  it("have unique kebab-case slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("every project has an https demo and a GitHub repo", () => {
    for (const p of projects) {
      expect(new URL(p.demo).protocol).toBe("https:");
      expect(p.repo).toMatch(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/);
      expect(p.stack.length).toBeGreaterThan(0);
      expect(p.summary.length).toBeLessThanOrEqual(160);
    }
  });

  it("exactly one featured case study comes first", () => {
    const featured = projects.filter((p) => p.featured);
    expect(featured).toHaveLength(1);
    expect(projects[0]?.featured).toBeDefined();
  });

  it("case study follows task → approach → challenges → result → differently", () => {
    const headings = projects[0]?.featured?.sections.map((s) => s.heading);
    expect(headings).toEqual([
      "The task",
      "Approach",
      "Challenges",
      "Result",
      "What I would do differently",
    ]);
  });

  it("featured pictures exist in both themes and both widths", () => {
    for (const p of projects) {
      if (!p.featured) continue;
      for (const theme of ["light", "dark"]) {
        for (const w of [800, 1600]) {
          expect(existsSync(`public${p.featured.picture.base}-${theme}-${w}.webp`)).toBe(true);
        }
      }
      expect(p.featured.picture.alt.length).toBeGreaterThan(10);
    }
  });
});

describe("content", () => {
  it("never names the enterprise", () => {
    const texts = textFields({ profile, projects, about, stack });
    for (const t of texts) for (const re of IDENTIFYING) expect(t, t).not.toMatch(re);
  });

  it("uses public contacts only", () => {
    expect(profile.email).toMatch(/^[\w.+-]+@[\w-]+\.[\w.]+$/);
    expect(JSON.stringify(profile)).not.toMatch(/t\.me|telegram|\+38/i);
  });

  it("links point to https or site paths", () => {
    const hrefs = [
      ...Object.values(profile.links),
      about.sideProject.link.href,
      ...projects.flatMap((p) => [p.demo, p.repo]),
    ];
    for (const h of hrefs) expect(h).toMatch(/^(https:\/\/|\/)/);
    expect(existsSync("public/cv.pdf")).toBe(true);
  });
});
