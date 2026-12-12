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
  'privacy-policy.html',
  'user-agreement.html',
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

  assert.equal(translateValue('Sleep should ask less of you.', 'zh-CN'), '睡眠，本该少一点打扰。');
  assert.equal(translateValue('Better sleep, considered carefully.', 'zh-CN'), '好睡眠，值得认真研究。');
  assert.equal(translateValue('The Thermoregulation Problem', 'zh-CN'), '体温调节难题');
  assert.equal(translateValue('Page not found', 'zh-CN'), '页面未找到');
  assert.ok(Object.keys(translations).length >= 220, 'the shared dictionary should cover the complete site, not only navigation');
});

test('Chinese locale covers the company-led About story', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Sleep should ask less of you.', 'zh-CN'), '睡眠，本该少一点打扰。');
  assert.equal(translateValue('Tony kept waking up tired.', 'zh-CN'), 'Tony 总是在疲惫中醒来。');
  assert.equal(translateValue('Good sleep within reach. Technology without intrusion.', 'zh-CN'), '好眠可及，科技无扰');
  assert.equal(translateValue('Sleep technology', 'zh-CN'), '睡眠科技');
  assert.equal(translateValue('A quiet, softly lit HoneySleep bedroom at night', 'zh-CN'), '夜色中安静、柔和照明的 HoneySleep 卧室');
});

test('Chinese copy covers detailed product, policy, and journal content', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Washable cover', 'zh-CN'), '可清洗床垫套');
  assert.equal(translateValue('When will my order ship?', 'zh-CN'), '我的订单何时发货？');
  assert.equal(translateValue('Every component is covered against defects for two years from delivery. If anything fails, we replace it.', 'zh-CN'), '自交付之日起，每个组件均享受两年缺陷保修。任何组件出现故障，我们都会更换。');
  assert.equal(translateValue('Sleep, examined from every angle.', 'zh-CN'), '从每个角度研究睡眠。');
  assert.equal(translateValue('Methods, limitations, and sources will be added as each claim is verified.', 'zh-CN'), '每项说明完成验证后，我们会同步补充方法、限制与来源。');
});

test('Chinese copy covers the functional support guide template', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Setup & care', 'zh-CN'), '设置与护理');
  assert.equal(translateValue('Support guides', 'zh-CN'), '支持指南');
  assert.equal(translateValue('Browse support', 'zh-CN'), '浏览支持');
  assert.equal(translateValue('Set up in three steps', 'zh-CN'), '三步完成设置');
  assert.equal(translateValue('Email your order number', 'zh-CN'), '发送订单号');
  assert.equal(translateValue('HSA/FSA documentation', 'zh-CN'), 'HSA/FSA 报销文件');
  assert.equal(translateValue('User Agreement', 'zh-CN'), '用户协议');
});

test('Chinese locale translates accessibility labels and image descriptions', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Select a product feature', 'zh-CN'), '选择产品功能');
  assert.equal(translateValue('Support topics', 'zh-CN'), '支持主题');
  assert.equal(translateValue('Two sleepers resting under independent temperature zones', 'zh-CN'), '两位睡眠者在独立温区下休息');
  assert.equal(translateValue('Hands using a screen late in the day', 'zh-CN'), '夜晚仍在使用屏幕的双手');
  assert.equal(translateValue('HoneySleep temperature-regulating sleep system in a modern bedroom', 'zh-CN'), '现代卧室中的 HoneySleep 温控睡眠系统');
  assert.equal(translateValue('HoneySleep bedroom setup', 'zh-CN'), 'HoneySleep \u5367\u5ba4\u5b89\u88c5\u793a\u610f');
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

test('Chinese locale covers the landing product title', () => {
  const { translateValue } = require('./localization');

  assert.equal(
    translateValue('Engineered for the whole night', 'zh-CN'),
    '\u4e3a\u6574\u591c\u597d\u7720\u800c\u751f\u3002',
  );
});

test('Chinese product copy preserves deliberate headings and product terminology', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Join the waitlist', 'zh-CN'), '立刻预约');
  assert.equal(translateValue('Sleep climate that learns both sides.', 'zh-CN'), '双侧自适应温控');
  assert.equal(translateValue('Designed around the whole night.', 'zh-CN'), '为整夜睡眠而设计');
  assert.equal(translateValue('30 dB. Designed for the bedroom.', 'zh-CN'), '30dB，为卧室而设计');
  assert.equal(translateValue('Sound lives in the cover.', 'zh-CN'), '助眠白噪音，融入床垫套');
  assert.equal(translateValue('Your personalized sleep companion.', 'zh-CN'), '私人睡眠伴侣');
  assert.equal(translateValue('Comfort lives in the small things.', 'zh-CN'), '细节之处，更舒适');
  assert.equal(translateValue('From box to bed in three steps.', 'zh-CN'), '三步完成安装');
  assert.equal(translateValue('The proof is in the architecture.', 'zh-CN'), '本地架构，\n看得见的隐私。');
  assert.equal(translateValue('What people ask before joining.', 'zh-CN'), '常见问题');
  assert.equal(translateValue('97% mite removal \u00b7 Scheduled heat cycle', 'zh-CN'), '97% 除螨率\n定时热力循环');
  assert.equal(translateValue('Your Sleep Is Our', 'zh-CN'), '\u4f60\u7684\u7761\u7720\uff0c\u662f\u6211\u4eec');
  assert.equal(translateValue('Top Priority', 'zh-CN'), '\u6700\u91cd\u8981\u7684\u4e8b');
  assert.equal(translateValue('Product features', 'zh-CN'), '\u4ea7\u54c1\u529f\u80fd');
  assert.equal(translateValue('Others', 'zh-CN'), '\u5176\u4ed6\u4ea7\u54c1');
  assert.equal(translateValue('Local processing by default', 'zh-CN'), '\u9ed8\u8ba4\u672c\u5730\u5904\u7406');
  assert.equal(translateValue('In-cover sound system', 'zh-CN'), '\u5e8a\u57ab\u5957\u5185\u7f6e\u58f0\u97f3');
  assert.equal(translateValue('Edge AI in your bed', 'zh-CN'), '\u5e8a\u8fb9\u7aef\u4fa7\u667a\u80fd');
});

test('Chinese locale covers product benefits and statistic context', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('A steadier night, from sleep onset to morning.', 'zh-CN'), '从入睡到清晨，让整夜睡眠更稳定。');
  assert.equal(translateValue('HoneySleep is designed to support the parts of sleep you notice: settling in, waking in the night, and how you feel in the morning.', 'zh-CN'), 'HoneySleep 关注那些真正能被感受到的睡眠变化：是否容易入睡、夜里是否醒来，以及清晨状态如何。');
  assert.equal(translateValue('Settle into sleep more easily.', 'zh-CN'), '更轻松地进入睡眠。');
  assert.equal(translateValue('Support more continuous deep sleep.', 'zh-CN'), '支持更连贯的深度睡眠。');
  assert.equal(translateValue('Wake less from temperature shifts.', 'zh-CN'), '减少温度变化带来的夜间醒来。');
  assert.equal(translateValue('Feel more restored in the morning.', 'zh-CN'), '醒来时，更有恢复感。');
  assert.equal(translateValue('How we report product figures', 'zh-CN'), '我们如何说明产品数据');
  assert.equal(translateValue('Engineering design target', 'zh-CN'), '工程设计目标');
  assert.equal(translateValue('Pre-release test figure', 'zh-CN'), '发布前测试数据');
});

test('Chinese locale covers the consolidated product evaluator', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('Your whole night, in one system.', 'zh-CN'), '一套系统，照顾整晚。');
  assert.equal(translateValue('Sleep deeper. Wake more restored.', 'zh-CN'), '睡得更深，醒得更有精神。');
  assert.equal(translateValue('The features that matter at night.', 'zh-CN'), '夜间真正有用的功能。');
  assert.equal(translateValue('Inside the hub.', 'zh-CN'), '中枢内部。');
  assert.equal(translateValue('Choose at least one thing you would like to improve.', 'zh-CN'), '请至少选择 1 项。');
});

test('Chinese product copy stays concise and product-led', () => {
  const { translateValue } = require('./localization');

  const expected = {
    'The complete sleep system': '完整睡眠系统',
    'Your whole night, in one system.': '一套系统，照顾整晚。',
    'Personalized sleep companion': '睡眠伴侣',
    'Personalized sleep companion selected.': '已选择睡眠伴侣。',
    '30 dB at 1 metre': '1 米处 30 dB',
    'HoneySleep combines adaptive dual-side climate, local sleep processing, integrated sound, and bedside control in the bed you already own.': 'HoneySleep 将双侧温控、本地处理、内置声音和床边控制，集成在你现有的床上。',
    'Sleep insights and bedside control without reaching for your phone.': '查看睡眠数据，床边完成控制。',
    'Category comparison': '同类对比',
    'One system, fewer trade-offs.': '一套系统，少些妥协。',
    'Compare the capabilities typically found across separate sleep products.': '对比分散在不同产品中的功能。',
    'Typical products vary; this table summarizes common category patterns.': '不同型号配置不同，表中为常见情况。',
    'Sleep outcomes': '睡眠表现',
    'Sleep deeper. Wake more restored.': '睡得更深，醒得更有精神。',
    'See the sleep science': '看睡眠科学',
    'Fall asleep without fighting the heat.': '不被闷热打扰，轻松入睡。',
    'Protect the deepest part of your night.': '守住夜间深睡。',
    'Stay asleep through hot-and-cold swings.': '冷热变化，也能安稳睡。',
    'Wake ready for the day.': '醒来，准备好迎接一天。',
    'Why temperature matters': '温度为何重要',
    'Product verification': '产品数据',
    'The features that matter at night.': '夜间真正有用的功能。',
    'Start with the parts of HoneySleep that change how the night feels, then scan the details before you decide.': '先看影响夜晚体验的核心功能，再了解细节。',
    'Why it matters': '实际体验',
    'Inside the hub.': '中枢内部。',
    'Simple setup.': '轻松安装。',
    'Set up the complete system in three steps.': '三步完成整套系统安装。',
    'The details before you buy.': '购买前，先看细节。',
    'Before you decide.': '购买前须知。',
    'Clear answers on ownership, privacy, care, and what happens next.': '关于隐私、护理与购买流程的清晰说明。',
    'Tell us how you sleep and when you are considering a system. We will send the updates that fit your situation.': '告诉我们你的睡眠需求和购买计划，获取相关更新。',
    'No payment required. Pricing is shared before ordering.': '无需付款，购买前公布价格。',
    'Join the private preview': '申请抢先体验',
    'We will email product availability, pricing, and early launch access.': '价格、供货与首发信息将发送至你的邮箱。',
    'Feature index': '功能索引',
    'Waitlist progress': '申请进度',
    'Expected sleep outcomes': '预期睡眠表现',
    'Couple sleeping with each side of the HoneySleep cover set to a different temperature': 'HoneySleep 床垫套两侧设为不同温度，伴侣正在睡眠',
    'HoneySleep bedside hub processing sleep and climate data locally': 'HoneySleep 床边中枢在本地处理睡眠与温控数据',
    'HoneySleep hub shown with its quiet four-fan airflow system': 'HoneySleep 中枢与静音四风扇气流系统',
    'HoneySleep cover with integrated sound playing across the bed': 'HoneySleep 床垫套内置声音，覆盖整张床',
    'HoneySleep bedside companion displaying sleep insights and nighttime controls': 'HoneySleep 睡眠伴侣显示睡眠数据与夜间控制',
    'Woman checking the HoneySleep cover after its scheduled hygiene cycle': '女性在定时护理后检查 HoneySleep 床垫套',
    'Top view of the HoneySleep cover, hub, and bedside companion': 'HoneySleep 床垫套、中枢与睡眠伴侣俯视图',
    'HoneySleep cover, hub, and bedside companion arranged as a complete system': 'HoneySleep 床垫套、中枢与睡眠伴侣组成的完整系统',
  };

  for (const [source, translation] of Object.entries(expected)) {
    assert.equal(translateValue(source, 'zh-CN'), translation, source);
  }
});

test('shared styles keep the language switch visible on desktop and mobile ribbons', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

  assert.match(css, /\.language-switch\s*\{/);
  assert.match(css, /\.top-ribbon--scrolled\s+\.language-switch/);
  assert.match(css, /@media\s*\(max-width:\s*720px\)[\s\S]*?\.language-switch\s*\{/);
  assert.match(css, /\.language-switch:focus-visible/);
});

test('localization translates mobile comparison labels', () => {
  const source = fs.readFileSync(path.join(root, 'localization.js'), 'utf8');

  assert.match(source, /'data-category'/);
});

test('Chinese landing, About, and Support surfaces have no known English copy gaps', () => {
  const { translateValue } = require('./localization');

  const expected = {
    'Your temperature.': '\u4f60\u7684\u6e29\u5ea6\u3002',
    'Your system.': '\u4f60\u7684\u7cfb\u7edf\u3002',
    'A better night in rhythm': '\u987a\u5e94\u8282\u5f8b\uff0c\u4e00\u591c\u597d\u7720',
    'Good sleep should be for everyone.': '\u597d\u7761\uff0c\u5e94\u8be5\u5c5e\u4e8e\u6bcf\u4e2a\u4eba\u3002',
    'Popular searches': '\u70ed\u95e8\u641c\u7d22',
    'Install, fit, clean, store': '\u5b89\u88c5\u3001\u9002\u914d\u3001\u6e05\u6d01\u3001\u6536\u7eb3',
    'Delivery windows, tracking, regions': '\u914d\u9001\u65f6\u95f4\u3001\u7269\u6d41\u8ffd\u8e2a\u3001\u914d\u9001\u5730\u533a',
  };

  for (const [source, translation] of Object.entries(expected)) {
    assert.equal(translateValue(source, 'zh-CN'), translation, source);
  }
});
