import { readFile } from 'node:fs/promises';
import { join, normalize } from 'node:path';

const richPostsDir = normalize(join(process.cwd(), 'src', 'rich-posts'));
const richPostScope = '.rich-html-post';

export interface HtmlPost {
  title: string | null;
  styles: string;
  body: string;
}

function scopeSelector(selector: string): string {
  const trimmed = selector.trim();
  if (trimmed === ':root' || trimmed === 'html' || trimmed === 'body') {
    return richPostScope;
  }
  if (trimmed === '*') {
    return `${richPostScope} *`;
  }
  if (trimmed.startsWith(richPostScope)) {
    return trimmed;
  }

  return `${richPostScope} ${trimmed}`;
}

function scopeSelectorList(selectorList: string): string {
  return selectorList
    .split(',')
    .map(scopeSelector)
    .join(', ');
}

function scopeHtmlPostStyles(styles: string): string {
  return styles.replace(/(^|[{}])\s*([^{}@]+?)\s*\{/g, (_match, boundary: string, selectorList: string) => {
    return `${boundary}${scopeSelectorList(selectorList)} {`;
  });
}

export async function loadHtmlPost(relativePath: string): Promise<HtmlPost> {
  if (relativePath.includes('..') || relativePath.startsWith('/')) {
    throw new Error(`Invalid rich post path: ${relativePath}`);
  }

  const fullPath = normalize(join(richPostsDir, relativePath));
  if (!fullPath.startsWith(richPostsDir)) {
    throw new Error(`Rich post path escapes directory: ${relativePath}`);
  }

  const html = await readFile(fullPath, 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() ?? null;
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((match) => match[1].trim())
    .filter(Boolean)
    .map(scopeHtmlPostStyles)
    .join('\n\n');
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]?.trim() ?? html;

  return { title, styles, body };
}
