import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const SITE = resolve(import.meta.dir, "../site");
const BASE = "https://aimerge-studio.github.io/tinginys/";
// google*.html is the Search Console proof file, not a page.
const pages = [...new Bun.Glob("**/*.html").scanSync(SITE)].filter((page) => !page.startsWith("google")).sort();
const read = (page) => readFileSync(join(SITE, page), "utf8");
const first = (html, pattern) => html.match(pattern)?.[1];

function target(page, link) {
  const path = link.split(/[?#]/)[0];
  if (path === "") return join(SITE, page);
  const file = path.startsWith("/tinginys/")
    ? join(SITE, path.slice("/tinginys/".length))
    : resolve(SITE, dirname(page), path);
  return existsSync(file) && statSync(file).isDirectory() ? join(file, "index.html") : file;
}

describe("every page", () => {
  test("there is a home page", () => expect(pages).toContain("index.html"));

  for (const page of pages) {
    test(page, () => {
      const html = read(page);
      expect(html).toContain('<html lang="lt">');
      expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
      expect(first(html, /<title>([^<]+)<\/title>/)).toBeTruthy();
      expect(first(html, /<meta name="description" content="([^"]+)"/)).toBeTruthy();
      if (page !== "404.html") {
        expect(first(html, /<link rel="canonical" href="([^"]+)"/)).toBe(BASE + page.replace(/index\.html$/, ""));
      }

      for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (/^(https?:|data:|mailto:)/.test(link)) continue;
        const file = target(page, link);
        expect(existsSync(file), `${page} links to missing ${link}`).toBe(true);
        const id = link.split("#")[1];
        if (id) expect(readFileSync(file, "utf8"), `${page} links to missing ${link}`).toContain(`id="${id}"`);
      }

      const visible = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ");
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        for (const item of JSON.parse(json)["@graph"]) {
          if (item["@type"] !== "Recipe") continue;
          const lines = [...item.recipeIngredient, ...item.recipeInstructions.map((step) => step.text)];
          expect(lines.length).toBeGreaterThan(5);
          for (const line of lines) expect(visible, `${page}: recipe data not on the page: ${line}`).toContain(line);
        }
      }
    });
  }

  test("the sitemap and share images cover every page", () => {
    const sitemap = readFileSync(join(SITE, "sitemap.xml"), "utf8");
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
    const indexed = pages.filter((page) => page !== "404.html");
    expect(listed).toEqual(indexed.map((page) => BASE + page.replace(/index\.html$/, "")).sort());
    for (const page of indexed) {
      const image = first(read(page), /<meta property="og:image" content="([^"]+)"/);
      expect(image).toBe(`${BASE}${page.replace("index.html", "og.png")}`);
      expect(existsSync(join(SITE, image.slice(BASE.length))), `${page} has no share image`).toBe(true);
    }
  });

  test("titles and descriptions are not repeated", () => {
    for (const pattern of [/<title>([^<]+)</, /<meta name="description" content="([^"]+)"/]) {
      const values = pages.map((page) => first(read(page), pattern));
      expect(new Set(values).size).toBe(values.length);
    }
  });
});
