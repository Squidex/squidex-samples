import { expect, test, type Page } from '@playwright/test';

const section = (page: Page, title: string) => page.getByRole('heading', { name: title, level: 2 });

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test('should show basics', async ({ page }) => {
    await expect(page).toHaveTitle('John Doe');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/John\s*Doe/);
    await expect(page.getByRole('img', { name: 'John Doe' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Github' })).toHaveAttribute('href', 'https://github.com/squidex');
    await expect(page.getByRole('link', { name: 'Email Me' })).toHaveAttribute('href', 'mailto:john.doe@example.com');
});

test('should show projects, newest first', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 3 }).filter({ hasText: /Trail Finder|Small Budget|Five Plates|Umbrella/ })).toHaveText([
        'Trail Finder',
        'Small Budget',
        'Five Plates',
        'Umbrella',
    ]);
});

test('should slide to last project', async ({ page, isMobile }) => {
    const project = page.getByRole('heading', { name: 'Umbrella' });

    await expect(project).not.toBeInViewport();

    if (isMobile) {
        await page.getByRole('button', { name: 'Go to project 4' }).click();
    } else {
        await page.setViewportSize({ width: 1440, height: 1400 });
        await page.getByRole('button', { name: 'Next' }).click();
        await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
    }

    await expect(project).toBeInViewport();
});

test('should show more experience', async ({ page }) => {
    await expect(page.getByText('Apr 2021 - Now')).toBeVisible();
    await expect(page.getByText('Jul 2013 - Sep 2013')).toBeHidden();

    await page.getByRole('button', { name: 'Show More...' }).first().click();

    await expect(page.getByText('Jul 2013 - Sep 2013')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show More...' })).toHaveCount(1);
});

test('should show more education', async ({ page }) => {
    await expect(page.getByText('Master of Computer Science')).toBeVisible();
    await expect(page.getByText('Bachelor of Computer Science')).toBeHidden();

    await page.getByRole('button', { name: 'Show More...' }).last().click();

    await expect(page.getByText('Bachelor of Computer Science')).toBeVisible();
});

test('should show skills and publications', async ({ page }) => {
    await expect(section(page, 'My Skills')).toBeVisible();
    await expect(page.getByText('TypeScript - Expert')).toBeVisible();
    await expect(section(page, 'Publications')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Content without pages' })).toBeVisible();
});

test('should open and close legal terms', async ({ page }) => {
    await page.getByRole('button', { name: 'Legal Terms' }).click();
    await expect(page.getByRole('dialog')).toContainText('This is a sample website.');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
});

test('should not scroll horizontally', async ({ page }) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
