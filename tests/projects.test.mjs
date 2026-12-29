import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { parse } from 'ultrahtml';
import { querySelectorAll } from 'ultrahtml/selector';

function page(path) {
  return parse(readFileSync(join(path, 'index.html'), 'utf8'));
}

function links(document, selector) {
  return querySelectorAll(document, selector).map(link => link.attributes.href);
}

test('visitors can send a suggestion directly without giving contact details', () => {
  const home = page('dist');
  const [form] = querySelectorAll(home, 'form[action="/api/suggestions"]');
  assert.ok(form, 'Missing the article suggestion form');
  assert.equal(form.attributes.method.toLowerCase(), 'post');
  const [field] = querySelectorAll(form, 'textarea[name="suggestion"]');
  assert.ok(field.attributes.id);
  assert.ok(querySelectorAll(form, 'label').some(label => label.attributes.for === field.attributes.id));
  assert.ok('required' in field.attributes);
  assert.equal(field.attributes.maxlength, '1000');
  assert.equal(querySelectorAll(form, 'input[type="email"]').length, 0);
  assert.equal(querySelectorAll(form, 'button[type="submit"]').length, 1);
  assert.equal(querySelectorAll(form, '[role="status"]').length, 1);
  assert.ok(links(home, 'a[href^="mailto:"]').every(href => !href.includes('?subject=')));
});

test('the homepage links to published articles with working section links and media', () => {
  const home = page('dist');
  const projects = links(home, 'h3 a');
  assert.ok(projects.includes('/projects/turtlebot'), 'Missing the published TurtleBot URL');

  const articles = projects.map(url => page(join('dist', url)));
  for (const article of articles) {
    const sections = querySelectorAll(article, 'h2').map(heading => '#' + heading.attributes.id);
    assert.deepEqual(links(article, 'nav[aria-label="Contents"] a'), sections);
  }

  for (const document of [home, ...articles]) {
    for (const { attributes } of querySelectorAll(document, 'img, video')) {
      for (const path of [attributes.src, attributes.poster]) {
        if (path?.startsWith('/')) assert.ok(existsSync(join('dist', path)), 'Missing ' + path);
      }
    }
  }
});

// Build sample entries separately so fixtures never appear in the deployable site.
function sampleSite(t) {
  const root = mkdtempSync(resolve('.astro/projects-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync('src', join(root, 'src'), {
    recursive: true,
    filter: path => resolve(path) !== resolve('src/content/projects'),
  });
  for (const file of ['astro.config.mjs', 'package.json', 'tsconfig.json']) {
    cpSync(file, join(root, file));
  }
  const projects = join(root, 'src/content/projects');
  mkdirSync(projects, { recursive: true });
  return {
    add(id, fields = '') {
      writeFileSync(join(projects, id + '.md'), `---
title: ${id}
description: Sample description
tools: [Astro]
${fields}
---
## Background
`);
    },
    build: () => execSync('npm run build', { cwd: root, stdio: 'pipe' }),
    output: join(root, 'dist'),
  };
}

test('projects sort by year and ID, and drafts have neither a link nor a page', t => {
  const site = sampleSite(t);
  site.add('undated');
  site.add('older', 'year: 2024');
  site.add('beta', 'year: 2026');
  site.add('alpha', 'year: 2026');
  site.add('unpublished', 'draft: true');
  site.build();

  assert.deepEqual(links(page(site.output), 'h3 a'), [
    '/projects/alpha', '/projects/beta', '/projects/older', '/projects/undated',
  ]);
  const article = page(join(site.output, 'projects/alpha'));
  assert.deepEqual(links(article, 'nav[aria-label="Contents"] a'), ['#background']);
  assert.equal(querySelectorAll(article, 'h2')[0]?.attributes.id, 'background');
  assert.ok(!existsSync(join(site.output, 'projects/unpublished/index.html')));
});

for (const [reason, fields, error] of [
  ['a misspelled draft flag', 'draf: true', /draf\b/],
  ['a blank article heading', 'headline: "  "', /headline/],
  ['a fractional year', 'year: 2026.5', /year/],
  ['an image without alt text', 'image: /images/example.webp', /imageAlt/],
  ['a non-HTTP source link', 'sourceUrl: ftp://example.org/project', /sourceUrl/],
]) {
  test('the build rejects ' + reason, t => {
    const site = sampleSite(t);
    site.add('invalid', fields);
    assert.throws(site.build, error);
  });
}
