const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = __dirname;
const publicPages = [
  'index.html',
  'product.html',
  'support.html',
  'support-setup.html',
  'support-shipping.html',
  'support-returns.html',
  'support-warranty.html',
  'blogs.html',
  'blogs-science.html',
  'blogs-health.html',
  'blog-article.html',
  'about.html',
  '404.html',
];

test('every public page loads the shared localization controller once', () => {
  for (const file of publicPages) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const matches = html.match(/<script\s+src="\.\/localization\.js"\s+defer><\/script>/g) || [];
    assert.equal(matches.length, 1, `${file} must load localization.js exactly once`);
  }
});

test('locale helpers normalize Chinese variants and preserve page URLs', () => {
  const {
    normalizeLocale,
    selectLocale,
    buildLocalizedUrl,
  } = require('./localization');

  assert.equal(normalizeLocale('zh'), 'zh-CN');
  assert.equal(normalizeLocale('zh-Hans-CN'), 'zh-CN');
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(selectLocale('?lang=zh', 'en'), 'zh-CN');
  assert.equal(selectLocale('', 'zh-CN'), 'zh-CN');
  assert.equal(
    buildLocalizedUrl('./product.html?ref=ribbon#local-processing', 'zh-CN', 'https://honeysleep.test/index.html'),
    '/product.html?ref=ribbon&lang=zh-CN#local-processing',
  );
});

test('Chinese locale translates core navigation, page copy, and interface states', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Product', 'zh-CN'), '产品');
  assert.equal(translateValue('Sleep at your temperature.', 'zh-CN'), '好温度，好睡眠。');
  assert.equal(translateValue('Sending...', 'zh-CN'), '提交中...');
  assert.equal(translateValue('Open navigation', 'zh-CN'), '打开导航菜单');
  assert.equal(translateValue('HoneySleep', 'zh-CN'), 'HoneySleep');
  assert.equal(translateValue('Unmapped product name', 'zh-CN'), 'Unmapped product name');
});

test('localization controller defines an accessible persistent ribbon switch', () => {
  const source = fs.readFileSync(path.join(root, 'localization.js'), 'utf8');

  assert.match(source, /className\s*=\s*['"]language-switch['"]/);
  assert.match(source, /aria-label/);
  assert.match(source, /HoneySleep:locale/);
  assert.match(source, /localStorage\.setItem/);
  assert.match(source, /中文/);
  assert.match(source, /EN/);
});

test('Chinese copy covers every public page family', () => {
  const { translateValue, translations } = require('./localization');

  assert.equal(translateValue('It started because one person couldn\u2019t sleep', 'zh-CN'), '始于一次失眠');
  assert.equal(translateValue('Better sleep, considered carefully.', 'zh-CN'), '好睡眠，值得认真研究。');
  assert.equal(translateValue('The Thermoregulation Problem', 'zh-CN'), '体温调节难题');
  assert.equal(translateValue('Page not found', 'zh-CN'), '页面未找到');
  assert.ok(Object.keys(translations).length >= 220, 'the shared dictionary should cover the complete site, not only navigation');
});

test('Chinese copy covers detailed product, policy, and journal content', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Washable cover', 'zh-CN'), '可清洗床垫套');
  assert.equal(translateValue('When will my order ship?', 'zh-CN'), '我的订单何时发货？');
  assert.equal(translateValue('Every component is covered against defects for two years from delivery. If anything fails, we replace it.', 'zh-CN'), '自交付之日起，每个组件均享受两年缺陷保修。任何组件出现故障，我们都会更换。');
  assert.equal(translateValue('Sleep, examined from every angle.', 'zh-CN'), '从每个角度研究睡眠。');
  assert.equal(translateValue('Methods, limitations, and sources will be added as each claim is verified.', 'zh-CN'), '每项说明完成验证后，我们会同步补充方法、限制与来源。');
});

test('Chinese locale translates accessibility labels and image descriptions', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Select a product feature', 'zh-CN'), '选择产品功能');
  assert.equal(translateValue('Support topics', 'zh-CN'), '支持主题');
  assert.equal(translateValue('Two sleepers resting under independent temperature zones', 'zh-CN'), '两位睡眠者在独立温区下休息');
  assert.equal(translateValue('Hands using a screen late in the day', 'zh-CN'), '夜晚仍在使用屏幕的双手');
  assert.equal(translateValue('HoneySleep temperature-regulating sleep system in a modern bedroom', 'zh-CN'), '现代卧室中的 HoneySleep 温控睡眠系统');
});

test('Chinese locale translates social and search metadata copy', () => {
  const { translateValue } = require('./localization');

  assert.equal(
    translateValue('HoneySleep is a smart mattress cover with independent climate for each side, local processing, built-in sound, and no subscription.', 'zh-CN'),
    'HoneySleep 智能床垫套支持双侧独立温控、数据本地处理与内置助眠白噪音，无需订阅。',
  );
});

test('Chinese marketing copy uses concise product-first phrasing', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('See How It Works', 'zh-CN'), '了解更多');
  assert.equal(translateValue('Your side. Their side.', 'zh-CN'), '一张床，两种温度。');
  assert.equal(translateValue('Two sleepers. Two temperatures.', 'zh-CN'), '两个人，两种温度。');
  assert.equal(translateValue('Your whole sleep setup, working as one.', 'zh-CN'), '整套睡眠用品，协同工作。');
  assert.equal(translateValue('Gentle wake vibration', 'zh-CN'), '轻柔振动唤醒');
  assert.equal(translateValue('Processing stays in the room.', 'zh-CN'), '数据本地处理，\n不出卧室。');
  assert.equal(translateValue('Start here', 'zh-CN'), '热门服务');
  assert.equal(translateValue('Sleep better or send it back.', 'zh-CN'), '安心试睡，不合适就退。');
});

test('Chinese product copy preserves deliberate headings and product terminology', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Join the waitlist', 'zh-CN'), '立刻预约');
  assert.equal(translateValue('Sleep climate that learns both sides.', 'zh-CN'), '双侧自适应温控');
  assert.equal(translateValue('Designed around the whole night.', 'zh-CN'), '围绕整夜睡眠而设计');
  assert.equal(translateValue('30 dB. Designed for the bedroom.', 'zh-CN'), '30dB，为卧室而设计');
  assert.equal(translateValue('Sound lives in the cover.', 'zh-CN'), '助眠白噪音，融入床垫套');
  assert.equal(translateValue('Your personalized sleep companion.', 'zh-CN'), '专属睡眠伴侣');
  assert.equal(translateValue('Comfort lives in the small things.', 'zh-CN'), '细节，为每晚而设');
  assert.equal(translateValue('From box to bed in three steps.', 'zh-CN'), '三步完成安装');
  assert.equal(translateValue('The proof is in the architecture.', 'zh-CN'), '本地架构，\n看得见的隐私。');
  assert.equal(translateValue('What people ask before joining.', 'zh-CN'), '常见问题');
  assert.equal(translateValue('97% mite removal \u00b7 Scheduled heat cycle', 'zh-CN'), '97% 除螨率\n定时热力循环');
  assert.equal(translateValue('Your Sleep Is Our', 'zh-CN'), 'Your Sleep Is Our');
  assert.equal(translateValue('Top Priority', 'zh-CN'), 'Top Priority');
});

test('Chinese product evaluator uses restrained hardware-style copy', () => {
  const { translateValue } = require('./localization');
  const expected = [
    ['Your whole night, in one system.', '一套系统，贯穿整晚。'],
    ['See if it’s right for you', '了解是否适合你'],
    ['One system, fewer trade-offs.', '一套系统，少些取舍。'],
    ['The features that matter at night.', '整晚所需，集于一体。'],
    ['Why it matters', '实际体验'],
    ['Inside the hub.', '深入智能中枢。'],
    ['Works with your bed.', '适配现有床垫。'],
    ['The details before you buy.', '购买前，了解这些。'],
    ['Before you decide.', '购买前须知。'],
    ['Is HoneySleep right for you?', 'HoneySleep 是否适合你？'],
    ['What would you like to improve?', '希望改善哪些问题？'],
    ['Different partner preferences', '双方温度偏好不同'],
    ['Join the private preview', '申请抢先体验'],
    ['Choose at least one thing you would like to improve.', '请至少选择 1 项。'],
    ['Choose up to three.', '最多选择 3 项。'],
  ];

  for (const [source, target] of expected) {
    assert.equal(translateValue(source, 'zh-CN'), target, source);
  }
});

test('shared styles keep the language switch visible on desktop and mobile ribbons', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

  assert.match(css, /\.language-switch\s*\{/);
  assert.match(css, /\.top-ribbon--scrolled\s+\.language-switch/);
  assert.match(css, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.language-switch\s*\{/);
  assert.match(css, /\.language-switch:focus-visible/);
});
