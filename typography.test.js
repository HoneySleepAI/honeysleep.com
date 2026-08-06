const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');

const pages = [
  'index.html',
  'product.html',
  'about.html',
  'blogs.html',
  'blogs-science.html',
  'blogs-health.html',
  'blog-article.html',
  'support.html',
  'support-setup.html',
  'support-shipping.html',
  'support-returns.html',
  'support-warranty.html',
  '404.html',
];

const css = fs.readFileSync('typography.css', 'utf8');

test('every live page loads the shared typography layer after page styles', () => {
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8');
    const styles = [...html.matchAll(/<link rel="stylesheet" href="\.\/([^\"]+)"/g)].map(([, href]) => href);
    assert.equal(styles.at(-1), 'typography.css', `${file} should finish its stylesheet stack with typography.css`);
  }
});

test('shared typography defines one responsive scale for repeated roles', () => {
  for (const token of [
    '--type-label',
    '--type-meta',
    '--type-small',
    '--type-body',
    '--type-body-large',
    '--type-card-title',
    '--type-subsection-title',
    '--type-feature-title',
    '--type-section-title',
    '--type-page-title',
  ]) {
    assert.match(css, new RegExp(`${token}:\\s*[^;]+;`));
  }

  assert.match(css, /\.landing-hero h1,[\s\S]*\.product-evaluator__heading h1,[\s\S]*font-size: var\(--type-page-title\)/);
  assert.match(css, /\.product-console__header h2,[\s\S]*\.product-section-heading h2,[\s\S]*font-size: var\(--type-section-title\)/);
  assert.match(css, /\.product-console__panel h3,[\s\S]*\.product-feature-evaluator__content h3,[\s\S]*font-size: var\(--type-feature-title\)/);
  assert.match(css, /@media \(max-width: 640px\)[\s\S]*--type-page-title: 3\.25rem/);
});
