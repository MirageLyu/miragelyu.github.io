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

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log('Smoke checks passed');
