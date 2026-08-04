const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = __dirname;
const pages = [
  'index.html',
  'about.html',
  'blog-article.html',
  'blogs.html',
  'blogs-health.html',
  'blogs-science.html',
  'product.html',
  'support.html',
  'support-setup.html',
  'support-shipping.html',
  'support-returns.html',
  'support-warranty.html',
];

test('every content page places one shared email CTA before its final footer', () => {
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const sections = html.match(/<section class="site-waitlist"[\s\S]*?<\/section>/g) || [];
    const footers = html.match(/<footer\b[\s\S]*?<\/footer>/g) || [];
    const section = sections[0] || '';
    const footer = footers.at(-1) || '';

    assert.equal(sections.length, 1, `${page} should contain one shared waitlist section`);
    assert.ok(html.indexOf(section) < html.lastIndexOf(footer), `${page} waitlist should precede its footer`);
    assert.match(section, /Wake up to a bed that knows you\./, `${page} needs the shared heading`);
    assert.match(section, /class="[^"]*site-waitlist__form[^"]*"/, `${page} needs the shared form`);
    assert.match(section, /<label class="site-waitlist__label"[^>]*>Email address<\/label>/, `${page} needs a visible email label`);
    assert.match(section, /<input\b[^>]*type="email"[^>]*required/, `${page} needs a required email input`);
    assert.match(section, /<button\b[^>]*type="submit"[^>]*>Get Early Access<\/button>/, `${page} needs the waitlist submit action`);
    assert.doesNotMatch(footer, /waitlist/i, `${page} footer should not contain the waitlist`);
  }
});

test('the shared waitlist uses the supplied background with responsive form layout', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

  assert.ok(fs.existsSync(path.join(root, 'images', 'waitlist-back.png')));
  assert.match(css, /\.site-waitlist\s*{[^}]*url\("\.\/images\/waitlist-back\.png"\)[^}]*cover/s);
  assert.match(css, /\.site-waitlist \.site-waitlist__form\s*{[^}]*grid-template-columns:\s*minmax\(180px, 1fr\) auto;/s);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?\.site-waitlist \.site-waitlist__form\s*{[^}]*grid-template-columns:\s*minmax\(0, 1fr\);/s);
});
