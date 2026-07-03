# Personal Technical Blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deployable GitHub Pages personal technical blog with an Astro static-site framework, Light Terminal visual style, and the existing Programmatic Tool Calling HTML article imported as the first post.

**Architecture:** Astro renders a static site at the repository root for `https://miragelyu.github.io/`. The site uses content collections for agent-maintainable post metadata and a dedicated `html` post type for rich standalone HTML articles embedded inside a shared blog shell. Styling is centralized in CSS variables and reusable Astro components so future agent edits touch small, predictable files.

**Tech Stack:** Astro, TypeScript config, static HTML/CSS, Node/npm, GitHub Pages static output.

## Global Constraints

- Deploy path is GitHub Pages user-site root: `https://miragelyu.github.io/`, so Astro `base` stays `/`.
- Visual direction is Light Terminal: khaki/beige paper background, terminal/geek components, black-green code/terminal accents.
- HTML support is first-class: the existing local HTML post must be preserved as a rich post rather than manually rewritten to Markdown.
- Agent maintainability is required: content metadata, layouts, theme tokens, and article imports must live in predictable, small files.
- Do not require the user to manually edit files.
- Source article: `/Volumes/T7/inner/CodeAgent/packages/codeagent/docs/programmatic-tool-calling-deep-dive.html`.

---

## File Structure

- `package.json` — npm scripts and Astro dependency.
- `astro.config.mjs` — static output configuration for GitHub Pages root.
- `tsconfig.json` — Astro TypeScript defaults.
- `.gitignore` — ignore dependencies, build output, local visual companion files, and logs.
- `src/content/config.ts` — content collection schema for blog posts.
- `src/content/posts/programmatic-tool-calling-deep-dive.json` — structured metadata for the imported HTML post.
- `src/data/site.ts` — site title, description, nav links, and social-ish metadata.
- `src/styles/global.css` — Light Terminal theme tokens and global components.
- `src/layouts/BaseLayout.astro` — shared HTML document shell and SEO meta.
- `src/layouts/PostLayout.astro` — article shell with metadata, terminal header, and navigation.
- `src/components/SiteHeader.astro` — reusable header/navigation.
- `src/components/SiteFooter.astro` — reusable footer.
- `src/components/PostCard.astro` — reusable post card for indexes.
- `src/pages/index.astro` — homepage.
- `src/pages/posts/index.astro` — all posts index.
- `src/pages/posts/[slug].astro` — dynamic post page that embeds imported HTML.
- `src/pages/about.astro` — short about page.
- `src/pages/rss.xml.js` — RSS feed endpoint.
- `src/lib/htmlPost.ts` — server-side helper to extract body content and selected metadata from rich HTML files.
- `src/rich-posts/programmatic-tool-calling-deep-dive.html` — copied imported article source.
- `public/favicon.svg` — simple terminal-style favicon.

## Task 1: Scaffold Astro Static Site

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `.gitignore`

**Interfaces:**
- Produces npm scripts: `npm run dev`, `npm run build`, `npm run preview`.
- Produces Astro project root configured for static output.

- [ ] **Step 1: Create project configuration**

Write `package.json`:

```json
{
  "name": "miragelyu-github-io",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro check && astro build",
    "preview": "astro preview",
    "astro": "astro"
  },
  "dependencies": {
    "@astrojs/check": "^0.9.4",
    "astro": "^5.0.0",
    "typescript": "^5.6.0"
  },
  "devDependencies": {}
}
```

Write `astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://miragelyu.github.io',
  output: 'static',
});
```

Write `tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "baseUrl": "."
  }
}
```

Write `.gitignore`:

```gitignore
node_modules/
dist/
.astro/
.env
.DS_Store
.superpowers/
excalidraw.log
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 3: Verify baseline Astro command**

Run: `npm run astro -- --version`

Expected: Astro prints a version without errors.

## Task 2: Add Site Data, Content Model, and Rich HTML Helper

**Files:**
- Create: `src/data/site.ts`
- Create: `src/content/config.ts`
- Create: `src/content/posts/programmatic-tool-calling-deep-dive.json`
- Create: `src/lib/htmlPost.ts`
- Create directory: `src/rich-posts/`
- Copy source article to: `src/rich-posts/programmatic-tool-calling-deep-dive.html`

**Interfaces:**
- `site` export from `src/data/site.ts`.
- `posts` content collection with `title`, `description`, `publishedAt`, `updatedAt`, `tags`, `series`, `kind`, `htmlSource`, `heroCommand`, `featured`.
- `loadHtmlPost(relativePath: string): Promise<{ title: string | null; body: string }>` from `src/lib/htmlPost.ts`.

- [ ] **Step 1: Create site metadata**

Write `src/data/site.ts`:

```ts
export const site = {
  title: 'Mirage Tech Notes',
  shortTitle: '~/miragelyu.dev',
  description: 'Light terminal notes on agent systems, Claude API, tool use, and software engineering.',
  url: 'https://miragelyu.github.io',
  author: 'MirageLyu',
  nav: [
    { href: '/', label: 'Home' },
    { href: '/posts/', label: 'Posts' },
    { href: '/about/', label: 'About' },
  ],
};
```

- [ ] **Step 2: Define content collection schema**

Write `src/content/config.ts`:

```ts
import { defineCollection, z } from 'astro:content';

const posts = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    kind: z.enum(['html', 'mdx']).default('html'),
    htmlSource: z.string(),
    heroCommand: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { posts };
```

- [ ] **Step 3: Add imported post metadata**

Write `src/content/posts/programmatic-tool-calling-deep-dive.json`:

```json
{
  "title": "Programmatic Tool Calling 深度图解",
  "description": "一篇面向工程师的中文深度图解：解释 Programmatic Tool Calling 如何把多步工具编排、大结果过滤、fan-out/fan-in 留在 code execution 程序层。",
  "publishedAt": "2026-07-02",
  "updatedAt": "2026-07-02",
  "tags": ["Claude API", "Tool Use", "Programmatic Tool Calling", "Agent Systems"],
  "series": "Claude 工具调用",
  "kind": "html",
  "htmlSource": "programmatic-tool-calling-deep-dive.html",
  "heroCommand": "open ./posts/programmatic-tool-calling-deep-dive",
  "featured": true
}
```

- [ ] **Step 4: Copy source HTML article**

Copy `/Volumes/T7/inner/CodeAgent/packages/codeagent/docs/programmatic-tool-calling-deep-dive.html` to `src/rich-posts/programmatic-tool-calling-deep-dive.html` unchanged.

- [ ] **Step 5: Create HTML extraction helper**

Write `src/lib/htmlPost.ts`:

```ts
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const richPostsDir = normalize(join(here, '..', 'rich-posts'));

export async function loadHtmlPost(relativePath: string): Promise<{ title: string | null; body: string }> {
  if (relativePath.includes('..') || relativePath.startsWith('/')) {
    throw new Error(`Invalid rich post path: ${relativePath}`);
  }

  const fullPath = normalize(join(richPostsDir, relativePath));
  if (!fullPath.startsWith(richPostsDir)) {
    throw new Error(`Rich post path escapes directory: ${relativePath}`);
  }

  const html = await readFile(fullPath, 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() ?? null;
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]?.trim() ?? html;
  return { title, body };
}
```

- [ ] **Step 6: Verify TypeScript parsing through Astro check later**

Run after Task 5: `npm run build`

Expected: no path helper errors.

## Task 3: Build Light Terminal Theme and Shared Layouts

**Files:**
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/SiteHeader.astro`
- Create: `src/components/SiteFooter.astro`

**Interfaces:**
- `BaseLayout` props: `{ title: string; description?: string; bodyClass?: string }`.
- Header/footer import `site` from `src/data/site.ts`.

- [ ] **Step 1: Create global CSS theme**

Write `src/styles/global.css` with CSS variables for beige paper background, terminal accents, layout utilities, cards, buttons, post content wrappers, and responsive behavior.

- [ ] **Step 2: Create BaseLayout**

Write `src/layouts/BaseLayout.astro`:

```astro
---
import '../styles/global.css';
import SiteHeader from '../components/SiteHeader.astro';
import SiteFooter from '../components/SiteFooter.astro';
import { site } from '../data/site';

interface Props {
  title: string;
  description?: string;
  bodyClass?: string;
}

const { title, description = site.description, bodyClass = '' } = Astro.props;
const pageTitle = title === site.title ? title : `${title} · ${site.title}`;
---

<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{pageTitle}</title>
    <meta name="description" content={description} />
    <meta name="generator" content={Astro.generator} />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="alternate" type="application/rss+xml" title={site.title} href="/rss.xml" />
    <meta property="og:title" content={pageTitle} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={new URL(Astro.url.pathname, site.url).toString()} />
  </head>
  <body class={bodyClass}>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
  </body>
</html>
```

- [ ] **Step 3: Create SiteHeader**

Write `src/components/SiteHeader.astro` with nav links from `site.nav`, terminal-style brand, and current-page active state using `Astro.url.pathname`.

- [ ] **Step 4: Create SiteFooter**

Write `src/components/SiteFooter.astro` with short terminal prompt copy and RSS link.

## Task 4: Build Post Components and Pages

**Files:**
- Create: `src/components/PostCard.astro`
- Create: `src/layouts/PostLayout.astro`
- Create: `src/pages/index.astro`
- Create: `src/pages/posts/index.astro`
- Create: `src/pages/about.astro`
- Create: `src/pages/rss.xml.js`
- Create: `public/favicon.svg`

**Interfaces:**
- `PostCard` props: `{ post: CollectionEntry<'posts'> }`.
- `PostLayout` props: `{ title: string; description: string; publishedAt: string; updatedAt?: string; tags: string[]; heroCommand?: string }`.

- [ ] **Step 1: Create post card component**

Write `src/components/PostCard.astro` to render title, description, date, tags, and link to `/posts/${post.id}/`.

- [ ] **Step 2: Create post layout**

Write `src/layouts/PostLayout.astro` to wrap article content with a terminal command hero, metadata chips, tags, and a back-to-posts link.

- [ ] **Step 3: Create homepage**

Write `src/pages/index.astro` to load posts with `getCollection('posts')`, sort by date descending, show hero, featured post, and three sections: Essays, Lab, Index.

- [ ] **Step 4: Create posts index**

Write `src/pages/posts/index.astro` to list all posts using `PostCard`.

- [ ] **Step 5: Create about page**

Write `src/pages/about.astro` explaining the blog as agent-maintained technical notes.

- [ ] **Step 6: Create RSS endpoint**

Write `src/pages/rss.xml.js` that returns XML from the content collection using `Astro.site` or `site.url`.

- [ ] **Step 7: Create favicon**

Write `public/favicon.svg` as a small beige terminal icon.

## Task 5: Import Rich HTML Post into Dynamic Route

**Files:**
- Create: `src/pages/posts/[slug].astro`
- Modify: `src/styles/global.css`

**Interfaces:**
- Uses `loadHtmlPost(post.data.htmlSource)` from Task 2.
- Uses `PostLayout` from Task 4.

- [ ] **Step 1: Create dynamic static paths**

Write `src/pages/posts/[slug].astro` with `getStaticPaths()` returning all post IDs.

- [ ] **Step 2: Render HTML rich post**

Inside the page, call `loadHtmlPost(post.data.htmlSource)` and render the extracted body with `<Fragment set:html={body} />` inside `PostLayout`.

- [ ] **Step 3: Scope imported article styling**

Add CSS in `global.css` for `.rich-html-post` so the imported article works inside the new shell without leaking layout too badly. Keep the original article's internal styles available because the imported HTML body includes its own layout classes but not its `<head><style>`; if the head style extraction is needed, update `loadHtmlPost` to extract `<style>` tags and return them.

- [ ] **Step 4: Verify imported content**

Run: `npm run build`

Expected: generated route `/posts/programmatic-tool-calling-deep-dive/index.html` exists in `dist` and contains the article title and section text.

## Task 6: Build, Fix, and Verify Deployable Output

**Files:**
- Modify any file from prior tasks if build or rendering fails.
- Create optional: `README.md` update with maintenance commands.

**Interfaces:**
- Produces successful `npm run build`.
- Produces deployable `dist/` static site.

- [ ] **Step 1: Run full build**

Run: `npm run build`

Expected: Astro check passes and Astro builds static pages without errors.

- [ ] **Step 2: Inspect generated output**

Run: `find dist -maxdepth 3 -type f | sort`

Expected files include:

```text
dist/index.html
dist/about/index.html
dist/posts/index.html
dist/posts/programmatic-tool-calling-deep-dive/index.html
dist/rss.xml
```

- [ ] **Step 3: Run local preview smoke test**

Run: `npm run preview -- --host 127.0.0.1`

Expected: preview starts. Visit the homepage and imported post if a browser is available, or use `curl` to check status 200 and key text.

- [ ] **Step 4: Update README**

Write README sections for install, dev, build, and future agent maintenance conventions.

- [ ] **Step 5: Final verification**

Run: `npm run build`

Expected: PASS.

## Self-Review

- Spec coverage: The plan covers Astro setup, GitHub Pages root static output, Light Terminal visual theme, rich HTML import, content collection metadata, homepage/posts/about/RSS pages, and build verification.
- Placeholder scan: No TBD/TODO placeholders remain. Each task names concrete files and commands.
- Type consistency: `site`, `loadHtmlPost`, `PostCard`, and `PostLayout` names are consistent across tasks.
