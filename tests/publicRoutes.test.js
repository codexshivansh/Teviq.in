import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('hosting rewrites only pages rendered by the public router', () => {
  const { rewrites } = JSON.parse(read('vercel.json'));
  const routerPaths = [...read('src/App.jsx').matchAll(/<Route path="([^"]+)"/g)].map(([, path]) => path);
  const policyPaths = [...read('src/data/policies.js').matchAll(/\bslug: '([^']+)'/g)].map(([, slug]) => `/policies/${slug}`);
  const expected = routerPaths.flatMap((path) => {
    if (path === '/') return [];
    return path === '/policies/:policySlug' ? policyPaths : [path];
  });

  assert.deepEqual(rewrites.map(({ source }) => source).sort(), expected.sort());
  assert.ok(rewrites.every(({ source, destination }) => /^\/[a-z0-9/-]+$/.test(source) && destination === '/index.html'));
  assert.ok(rewrites.every(({ source }) => !source.startsWith('/admin')));
});

test('the hosted 404 has a heading and home link and can render without the app', () => {
  const html = read('public/404.html');
  assert.match(html, /<h1>Page not found<\/h1>/);
  assert.match(html, /<a href="\/">Back to Teviq<\/a>/);
  assert.match(html, /name="robots" content="noindex"/);
  assert.doesNotMatch(html, /<script\b|<iframe\b|id="root"/i);
});
