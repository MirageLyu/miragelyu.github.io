import { existsSync, readFileSync } from 'node:fs';

const checks = [
  {
    path: 'dist/index.html',
    includes: ['Light terminal notes for systems that use tools.', 'Programmatic Tool Calling 深度图解'],
  },
  {
    path: 'dist/posts/index.html',
    includes: ['Posts', 'Programmatic Tool Calling 深度图解'],
  },
  {
    path: 'dist/posts/programmatic-tool-calling-deep-dive/index.html',
    includes: ['Programmatic Tool Calling 深度图解', 'PTC 的五个角色', 'allowed_callers'],
  },
  {
    path: 'dist/rss.xml',
    includes: ['<rss version="2.0">', 'Programmatic Tool Calling 深度图解'],
  },
];

const failures = [];
for (const check of checks) {
  if (!existsSync(check.path)) {
    failures.push(`${check.path} does not exist`);
    continue;
  }
  const text = readFileSync(check.path, 'utf8');
  for (const snippet of check.includes) {
    if (!text.includes(snippet)) {
      failures.push(`${check.path} missing ${JSON.stringify(snippet)}`);
    }
  }
}

const richPostPath = 'dist/posts/programmatic-tool-calling-deep-dive/index.html';
if (existsSync(richPostPath)) {
  const text = readFileSync(richPostPath, 'utf8');
  const inlineStyle = text.match(/<main>\s*<style>([\s\S]*?)<\/style>/)?.[1] ?? '';
  const globalSelectors = [':root', 'html', 'body', 'a', 'h1', '.nav', '.tag', '.subtitle', '.hero', 'table', 'pre', 'code'];

  for (const selector of globalSelectors) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const selectorPattern = new RegExp(`(^|[},])\\s*${escaped}(?=[\\s,{.:#>\\[])`);
    if (selectorPattern.test(inlineStyle)) {
      failures.push(`${richPostPath} rich-post stylesheet leaks global selector ${selector}`);
    }
  }

  if (!inlineStyle.includes('.rich-html-post .nav')) {
    failures.push(`${richPostPath} rich-post stylesheet does not scope article nav styles`);
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log('Smoke checks passed');
