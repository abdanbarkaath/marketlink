import { expect, test } from '@playwright/test';

test.use({ channel: 'msedge' });
const baseURL = process.env.ML_BASE_URL || 'http://localhost:3000';

test('guest buyers can review, edit and apply guided recommendations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL);
  await page.getByRole('link', { name: 'Help me decide', exact: true }).press('Enter');
  await expect(page).toHaveURL(/\/help-me-decide$/);
  await page.getByLabel('Your main goal').selectOption('need-more-customers');
  await page.getByLabel('Do you have a website?').selectOption('existing');
  await page.getByLabel('Who do you want to reach?').selectOption('local');
  const zip = page.getByLabel('ZIP code');
  const review = page.getByRole('button', { name: 'See suggested services' });
  await zip.fill('12');
  await review.press('Enter');
  await expect(page.getByRole('alert').filter({ hasText: 'five-digit ZIP' })).toBeVisible();
  await expect(zip).toBeFocused();
  await zip.fill('60601');
  await page.getByLabel('Distance').selectOption('20');
  await review.press('Enter');

  const suggestions = page.getByRole('heading', { name: 'Suggested services' });
  await expect(suggestions).toBeFocused();
  await page.getByRole('button', { name: 'Edit answers' }).click();
  await expect(zip).toHaveValue('60601');
  await review.click();
  await page.getByRole('checkbox', { name: /Lead Generation/ }).uncheck();
  await page.getByLabel('Add another service').selectOption('brand-design-print.brand-identity');
  await page.getByRole('button', { name: 'Remove Brand Identity' }).click();
  await expect(page.getByLabel('Add another service')).toBeFocused();
  await page.getByLabel('Match services').selectOption('all');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.getByRole('button', { name: 'Find experts' }).click();
  await expect(page).toHaveURL(/\/experts\?/);
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
    skills: 'local-search-seo.local-seo,website-landing-pages.landing-pages',
    match: 'all',
    zip: '60601',
    radius: '20',
  });
  await expect(page.getByRole('button', { name: 'Remove Local SEO filter' })).toBeVisible();
  await expect(page.getByLabel('Match services')).toHaveValue('all');
});

test('buyers can skip optional answers and browse without service or location filters', async ({ page }) => {
  await page.goto(`${baseURL}/help-me-decide`);
  await page.getByLabel('Your main goal').selectOption('need-more-customers');
  await page.getByLabel('Do you have a website?').selectOption('none');
  await page.getByRole('button', { name: 'Clear answers' }).click();
  await expect(page.getByLabel('Your main goal')).toHaveValue('');
  await expect(page.getByLabel('Do you have a website?')).toHaveValue('');
  await page.getByLabel('Your main goal').selectOption('not-sure');
  await page.getByRole('button', { name: 'See suggested services' }).click();
  await page.getByRole('checkbox', { name: /Marketing Strategy/ }).uncheck();
  await page.getByRole('button', { name: 'Find experts' }).click();
  await expect(page).toHaveURL(`${baseURL}/experts`);
});
