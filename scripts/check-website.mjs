// Run npm run test:website against the Vite dev server on port 5173.
// Use --flows for a quick interaction-only check during iteration.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium, expect } = require('@playwright/test');
const AxeBuilder = process.argv.includes('--axe') && require('@axe-core/playwright').default;
const baseURL = process.env.TEVIQ_WEBSITE_TEST_URL || 'http://127.0.0.1:5173';
const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
const routes = ['/', ...rewrites.map(({ source }) => source)];
const missing = '/missing-preview-route';
const widths = [1440, 1024, 768, 390, 320];
const issues = new Set();
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined) });
try {
  const context = await browser.newContext({ baseURL, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL) return route.continue();
    issues.add('Blocked external request to ' + url.origin);
    return route.abort();
  });
  // Keep the page stable if Vite sends hot updates during a resize.
  await context.routeWebSocket('**/*', socket => {
    if (new URL(socket.url()).host !== new URL(baseURL).host) issues.add('Blocked external socket');
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => issues.add(page.url() + ' ' + error.message));
  context.on('response', response => {
    if (response.status() >= 400 && response.url() !== baseURL + missing)
      issues.add(response.status() + ' ' + response.url());
  });
  const resize = width => page.setViewportSize({ width, height: width < 640 ? 780 : 900 });
  for (const path of process.argv.includes('--flows') ? [missing] : [...routes, missing]) {
    await resize(widths[0]);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const heading = page.locator('main h1');
    await expect(heading).toBeVisible();
    assert.equal(/not found/i.test(await heading.innerText()), path === missing, path);
    await page.evaluate(() => document.fonts.ready);
    for (const href of await page.locator('a[href]').evaluateAll(links => links.map(a => a.href))) {
      const url = new URL(href);
      if (url.origin === baseURL && !routes.includes(url.pathname)) issues.add(path + ' broken link ' + href);
    }
    for (const width of widths) {
      await resize(width);
      const overflows = await page.evaluate(async () => {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const hits = document.documentElement.scrollWidth > innerWidth + 1 ? ['document'] : [];
        for (const item of document.querySelectorAll('header nav, main h1, main h2, main button, main a, main input, main select, footer a')) {
          const box = item.getBoundingClientRect();
          if (box.width > 1 && (box.left < -2 || box.right > innerWidth + 2))
            hits.push(item.tagName + ' ' + item.textContent.trim().slice(0, 44));
        }
        return hits;
      });
      if (overflows.length) issues.add(path + ' @ ' + width + 'px overflow ' + overflows.join(', '));
      if (AxeBuilder && [390, 1440].includes(width) && ['/', '/product', '/book-demo', '/pricing', '/policies'].includes(path)) {
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        for (const v of violations) issues.add(path + ' @ ' + width + 'px ' + v.id + ' ' + v.nodes.map(n => n.target.join(' ')).join(', '));
      }
    }
    console.log('Checked', path, widths.join('/'));
  }

  await resize(390);
  await page.locator('main a[href="/"]').first().click();
  await expect(page).toHaveURL(baseURL + '/');
  // Ensure the local mock is active before sending synthetic input.
  await expect(page.locator('script[data-brand-id="teviq"]')).toHaveAttribute('data-api-url', '/__preview');
  // A fresh visitor must see the greeting at every supported viewport, not only ultrawide screens.
  const greeting = page.locator('.site-greeting');
  const greetingButton = greeting.getByRole('button', { name: 'Hi! May I help you?' });
  await expect(greetingButton).toBeVisible({ timeout: 3000 });
  for (const width of [320, 390, 768, 1024, 1440, 1600]) {
    await resize(width);
    await expect(greetingButton).toBeVisible();
    await expect(greetingButton).toBeInViewport();
    const [bubble, launcher] = await Promise.all([
      greeting.boundingBox(), page.locator('.teviq-chat-button').boundingBox(),
    ]);
    assert(bubble.x >= 0 && bubble.x + bubble.width <= width, 'Greeting must fit viewport');
    assert(width <= 1100 ? bubble.y >= launcher.y + launcher.height : bubble.y + bubble.height <= launcher.y,
      'Greeting must clear the responsive mascot');
  }
  await resize(390);
  const greetingMenu = page.locator('header button[aria-controls="mobile-navigation"]');
  await greetingMenu.click();
  const homeLink = page.locator('#mobile-navigation a[href="/"]');
  await expect(homeLink).toBeVisible();
  assert(await homeLink.evaluate(link => {
    const nav = link.getBoundingClientRect();
    const bubble = document.querySelector('.site-greeting').getBoundingClientRect();
    const left = Math.max(nav.left, bubble.left), right = Math.min(nav.right, bubble.right);
    const top = Math.max(nav.top, bubble.top), bottom = Math.min(nav.bottom, bubble.bottom);
    if (left >= right || top >= bottom) return true;
    return link.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
  }), 'Greeting must not intercept mobile navigation');
  await page.keyboard.press('Escape');
  await expect(greetingButton).toBeVisible();
  await greeting.getByRole('button', { name: 'Dismiss chat greeting' }).click();
  await expect(greeting).toHaveCount(0);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1100);
  await expect(greeting).toHaveCount(0);
  await page.evaluate(() => sessionStorage.removeItem('teviq_chat_greeting_dismissed'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(greetingButton).toBeVisible({ timeout: 3000 });
  await greetingButton.click();
  await expect(greeting).toHaveCount(0);
  const chat = page.locator('.teviq-chat-window.is-open');
  await expect(chat).toContainText(/simulated/i);
  await expect(chat.locator('.teviq-chat-close')).toBeFocused();
  if (AxeBuilder) {
    const { violations } = await new AxeBuilder({ page }).include('.teviq-chat-window').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    for (const v of violations) issues.add('Chat ' + v.id + ' ' + v.nodes.map(n => n.target.join(' ')).join(', '));
  }
  await chat.locator('.teviq-chat-input').fill('Which channels can I connect?');
  const [response] = await Promise.all([
    page.waitForResponse(baseURL + '/__preview/api/chat'),
    chat.locator('.teviq-chat-send').click(),
  ]);
  assert.equal(response.status(), 200);
  await expect(chat.locator('.teviq-chat-messages')).toContainText(/WhatsApp and Instagram/);
  await page.keyboard.press('Escape');
  await expect(chat).toHaveCount(0);
  await expect(page.locator('.teviq-chat-button')).toBeFocused();
  const menu = page.locator('header button[aria-controls="mobile-navigation"]');
  await menu.click();
  await expect(page.locator('#mobile-navigation')).toBeVisible();
  const lastLink = page.locator('#mobile-navigation a').last();
  await lastLink.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.site-logo')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await resize(1440);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  const resources = page.locator('header [aria-controls="resource-menu"]');
  await resources.click();
  await page.locator('#resource-menu a').first().focus();
  await page.keyboard.press('Escape');
  await expect(resources).toBeFocused();
  await expect(resources).toHaveAttribute('aria-expanded', 'false');
  for (const width of [1440, 390]) {
    await resize(width);
    for (const [channel, text] of [['Website', /service package/i], ['Instagram', /price is higher/i], ['WhatsApp', /delivery usually/i]]) {
      await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
      await page.locator('.channel-lens.lens-' + channel.toLowerCase()).click();
      await expect(page).toHaveURL(baseURL + '/?channel=' + channel.toLowerCase() + '#workspace');
      await expect(page.getByRole('tab', { name:channel })).toHaveAttribute('aria-selected', 'true');
      const message = page.locator('#workspace .customer-message').first();
      await expect(message).toContainText(text);
      await expect(message).toBeInViewport();
    }
  }
  console.log('Checked simulated chat, menus, focus and hero channel links on desktop and mobile.');
  await page.locator('.channel-card-foot[href*="channel=instagram"]').click();
  await expect(page.getByRole('tab', { name: /Instagram/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#workspace .customer-message').first()).toBeInViewport();
  await page.getByRole('button', { name: 'Pricing & billing' }).click();
  await expect(page.locator('#faq .faq-answer')).toContainText('1,000 monthly AI credits');
  await page.getByRole('button', { name: 'Product & setup' }).click();
  const question = page.locator('#faq button[aria-expanded]').nth(1);
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.locator('#mobile-navigation a[href="/pricing"]').click();
  await expect(page).toHaveURL(baseURL + '/pricing');
  for (const [currency, price, recharge] of [['USD', '$19.99', '$3.99'], ['INR', '₹999', '₹199']]) {
    await page.getByRole('button', { name: new RegExp(currency) }).click();
    await expect(page.locator('.workspace-price')).toContainText(price);
    await expect(page.locator('.workspace-recharge')).toContainText(recharge);
  }
  await resize(1440);
  await page.locator('header a[href="/product"]:visible').first().click();
  const tabs = page.getByRole('tab');
  await tabs.first().click();
  await tabs.first().press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText(/shipping policy/i);
  await page.locator('.demo-source summary').click();
  await expect(page.locator('.demo-source p')).toBeVisible();
  await page.locator('.knowledge-selectors button').last().click();
  await expect(page.locator('.knowledge-result')).toContainText(/setup/i);
  await page.locator('main a[href="/book-demo"]').first().click();
  const submit = page.locator('main form button[type=submit]');
  await submit.click();
  await expect(page.locator('main form [role=alert]')).toBeVisible();
  for (const [name, value] of Object.entries({ fullName: 'Demo User', brandName: 'Example', workEmail: 'demo@example.test', phone: '+12025550123' }))
    await page.locator('main input[name="' + name + '"]').fill(value);
  await submit.click();
  await expect(page.locator('main [role=status]')).toContainText(/no demo request was sent/i);
  console.log('Checked navigation, FAQ, pricing, sample channel selection and simulated booking.');
  assert.equal(issues.size, 0, 'Unexpected browser or layout issues');
} finally {
  for (const issue of issues) console.error(issue);
  await browser.close();
}
