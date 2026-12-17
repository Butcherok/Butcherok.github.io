/**
 * All site content lives in this one file.
 * Pages only render it; tests in tests/site-data.test.ts guard its shape.
 */

export interface Link {
  label: string;
  href: string;
}

export interface Picture {
  /** Base path without theme and width, e.g. /images/uzn-desna → /images/uzn-desna-light-800.webp */
  base: string;
  alt: string;
  width: number;
  height: number;
}

export interface CaseSection {
  heading: string;
  paragraphs?: string[];
  bullets?: { title: string; text: string }[];
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  demo: string;
  repo: string;
  featured?: {
    highlights: { title: string; text: string }[];
    picture: Picture;
    meta: { label: string; value: string }[];
    sections: CaseSection[];
  };
}

export const profile = {
  name: "Roman Shkliar",
  handle: "butcherok",
  role: "Fullstack JavaScript developer",
  location: "Kyiv, Ukraine",
  intro:
    "I build web interfaces and small tools that take repetitive work off people's hands — from React front-ends and Node.js APIs to Python scrapers and data pipelines.",
  status: "Open to remote fullstack roles and freelance projects",
  siteUrl: "https://butcherok.github.io",
  email: "roman.shkliar.dev@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/roman-shkliar/",
    github: "https://github.com/Butcherok",
    cv: "/cv.pdf",
  },
} as const;

export const stack: { group: string; items: string[] }[] = [
  {
    group: "Frontend",
    items: ["TypeScript", "JavaScript", "React", "Redux", "Astro", "HTML / CSS"],
  },
  {
    group: "Backend",
    items: ["Node.js", "Fastify", "Express", "MongoDB", "Zod", "Python", "Playwright"],
  },
  {
    group: "Tooling",
    items: ["Vitest", "ESLint", "GitHub Actions", "Lighthouse CI", "Docker"],
  },
];

export const projects: Project[] = [
  {
    slug: "municipal-website",
    title: "Website for a municipal enterprise, Kyiv",
    summary:
      "Bilingual public site and a content admin panel for non-technical staff. Built end to end — requirements, design system, code, CI and public release.",
    stack: ["Astro", "React", "TypeScript", "Fastify", "MongoDB", "GitHub Actions"],
    demo: "https://butcherok.github.io/uzn-desna/",
    repo: "https://github.com/Butcherok/uzn-desna",
    featured: {
      highlights: [
        { title: "Static-first", text: "public pages stay up while the free-tier API sleeps" },
        {
          title: "Shared schemas",
          text: "one TypeScript monorepo, Zod types across site, API and admin",
        },
        {
          title: "Quality gates",
          text: "70+ test files, Lighthouse and page-weight budgets in CI",
        },
      ],
      picture: {
        base: "/images/municipal-website",
        alt: "Home page of the municipal enterprise website on desktop and mobile",
        width: 1600,
        height: 900,
      },
      meta: [
        {
          label: "Role",
          value:
            "Sole developer, working with an AI coding assistant: I wrote the specification, made every decision and reviewed all code",
        },
        { label: "Timeline", value: "Nov – Dec 2026, three releases" },
        { label: "Budget", value: "Zero — free tiers only" },
        { label: "Languages", value: "Ukrainian and English" },
      ],
      sections: [
        {
          heading: "The task",
          paragraphs: [
            "A district greenery enterprise in Kyiv — over 200 staff — had no website of its own, only a page on its parent organisation's site that it could not edit. It needed a public site with services, contacts, green zones and the documents that public bodies must publish, and a way for one non-technical employee to keep it up to date.",
            "Constraints: no budget at all, no access to the enterprise's social media, and the result had to be maintainable after handover.",
          ],
        },
        {
          heading: "Approach",
          bullets: [
            {
              title: "Requirements first",
              text: "a written specification and a design system before any code; every non-obvious choice recorded as one of 80+ short decision records.",
            },
            {
              title: "Static-first architecture",
              text: "public pages are prebuilt with Astro and served from GitHub Pages, so they keep working while the free-tier backend sleeps.",
            },
            {
              title: "Thin backend, used only by the editor",
              text: "a Fastify + MongoDB API on Render serves the React admin panel; publishing runs a GitHub Actions pipeline that commits content and rebuilds the site.",
            },
            {
              title: "One source of types",
              text: "a TypeScript monorepo with shared Zod schemas validates the same data in the site build, the API and the admin panel.",
            },
          ],
        },
        {
          heading: "Challenges",
          bullets: [
            {
              title: "Integrations that did not survive contact",
              text: "a Facebook feed (no page access), a news source blocked by Cloudflare for CI runners, and a keep-alive pinger for the free backend were each tested, documented and dropped instead of half-shipped.",
            },
            {
              title: "Layout shift from font fallback",
              text: "the fallback font was 5% narrower and pushed CLS to 0.13; matching it with size-adjust fixed the shift, preloading did not.",
            },
            {
              title: "Small CSS bugs with real impact",
              text: "an invisible focus ring on the dark footer, a label with nowrap causing horizontal scroll on narrow phones, an SVG icon broken by a double hyphen in a comment — each traced to its root cause, fixed and recorded as a lesson.",
            },
          ],
        },
        {
          heading: "Result",
          bullets: [
            {
              title: "Fast on real devices",
              text: "Lighthouse on the live site, 14 pages, mobile: Performance 99–100, LCP up to 2.1 s, CLS up to 0.025, near-zero blocking time; public pages ship a single 2 KB inline script for the theme toggle.",
            },
            {
              title: "Accessible",
              text: "0 violations in 792 axe-core runs (WCAG 2.2 AA, both themes, normal and high contrast), full keyboard navigation, 44 px touch targets. Not verified: screen readers.",
            },
            {
              title: "Safe to run",
              text: "rate-limited login, actions pinned by commit hash, a build scan for secrets, a monthly backup workflow and a written restore runbook.",
            },
            {
              title: "Shipped",
              text: "three versions released in about three weeks; management approved opening the site to search engines.",
            },
          ],
        },
        {
          heading: "What I would do differently",
          bullets: [
            {
              title: "Prove integrations before planning around them",
              text: "a one-day spike per external source would have saved the three dropped features from the roadmap.",
            },
            {
              title: "Budget for a domain from day one",
              text: "a project-path address on GitHub Pages works, but it delays submitting the site to search engines.",
            },
            {
              title: "Enforce limits with checks, not promises",
              text: "the project-state document grew past its own size limit until a CI step started to enforce it.",
            },
          ],
        },
      ],
    },
  },
  {
    slug: "movies",
    title: "Movies",
    summary: "Movie search on the TMDB API with routing and lazy-loaded pages",
    stack: ["React", "React Router"],
    demo: "https://butcherok.github.io/goit-react-hw-05-movies/",
    repo: "https://github.com/Butcherok/goit-react-hw-05-movies",
  },
  {
    slug: "news",
    title: "News",
    summary: "News search with filters, favourites and a weather widget — team project",
    stack: ["JavaScript", "REST API"],
    demo: "https://vnko1.github.io/news-team-project/",
    repo: "https://github.com/vnko1/news-team-project",
  },
  {
    slug: "shop-for-gamers",
    title: "Shop for gamers",
    summary: "Landing page for a gaming store — team project",
    stack: ["HTML", "CSS"],
    demo: "https://vikasemenchuk.github.io/shop-for-gamers/",
    repo: "https://github.com/VikaSemenchuk/shop-for-gamers",
  },
];

export const about = {
  lead: [
    "I came to software from engineering management. For twenty years I have run maintenance teams, supply and infrastructure — first at a city gas utility, then as head of the engineering service at a municipal enterprise in Kyiv.",
    "In 2022–2023 I completed the Full Stack Developer programme at GoIT and have been building with JavaScript since. My strongest project so far is the website of a municipal enterprise, which I took from requirements to a public release, working solo with an AI coding assistant.",
    "What I bring from my first career: writing things down, planning before building, and caring whether the result actually works for the person who has to use it.",
  ],
  experience: [
    {
      role: "Head of engineering service",
      org: "Municipal enterprise, Kyiv",
      period: "2013 – present",
      text: "Energy and material supply, central warehouse, security, repair team for engineering networks.",
    },
    {
      role: "Service master",
      org: "JSC Kyivgas",
      period: "2006 – 2013",
      text: "Managed a team of line workers; maintenance and repair of utilities; project documentation.",
    },
  ],
  education: [
    { title: "Full Stack Developer", org: "GoIT IT School", period: "2022 – 2023" },
    {
      title: "National Technical University of Ukraine",
      org: "Igor Sikorsky Kyiv Polytechnic Institute",
      period: "1999 – 2006",
    },
  ],
  languages: ["Ukrainian — native", "English — pre-intermediate (A2)", "Russian — native"],
  sideProject: {
    text: "Outside of work I produce music as S#RP and automate the release workflow around it.",
    link: { label: "S#RP on YouTube", href: "https://www.youtube.com/@shrpmusic" },
  },
};
