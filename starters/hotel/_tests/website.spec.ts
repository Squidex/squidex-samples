import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

const PREVIEW_SECRET = process.env.PREVIEW_SECRET || 'preview';
const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET || 'revalidate';

const hotels = (page: Page) => page.getByTestId('hotel').getByRole('heading');
const offers = (page: Page) => page.getByTestId('offer').getByRole('heading');
const posts = (page: Page) => page.getByTestId('post').getByRole('heading');

function getDate(days: number) {
    return new Date(Date.now() + days * 86_400_000).toISOString().substring(0, 10);
}

test.describe('Languages', () => {
    test('should redirect to english by default', async ({ page }) => {
        await page.goto('/');

        await expect(page).toHaveURL(/\/en$/);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    test('should add language to other paths', async ({ page }) => {
        await page.goto('/hotels?amenity=pool');

        await expect(page).toHaveURL(/\/en\/hotels\?amenity=pool$/);
    });

    test('should keep page when language is changed', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');
        await page.getByRole('link', { name: 'Deutsch' }).click();

        await expect(page).toHaveURL(/\/de\/hotels\/stillwater$/);
        await expect(page.locator('html')).toHaveAttribute('lang', 'de');
        await expect(page.getByText('Bregenz, Österreich')).toBeVisible();
    });
});

test.describe('Languages of the browser', () => {
    test.use({ locale: 'de-DE' });

    test('should redirect to german', async ({ page }) => {
        await page.goto('/');

        await expect(page).toHaveURL(/\/de$/);
    });
});

test.describe('Pages', () => {
    test('should render sections of home page', async ({ page }) => {
        await page.goto('/en');

        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Small hotels for people who like it quiet');
        await expect(hotels(page)).toHaveText(['Terrace House', 'The Birch Rooms', 'Stillwater']);
        await expect(posts(page)).toHaveCount(3);

        await page.getByRole('link', { name: 'See the hotels' }).click();

        await expect(page).toHaveURL(/\/en\/hotels$/);
    });

    test('should open page from menu', async ({ page }) => {
        await page.goto('/en');
        await page.getByRole('navigation').getByRole('link', { name: 'About us' }).click();

        await expect(page).toHaveURL(/\/en\/about$/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('About us');
        await expect(page.locator('figure img')).toHaveCount(3);
    });

    for (const path of [
        '/en/unknown',
        '/en/hotels/unknown',
        '/en/hotels/stillwater/rooms/unknown',
        // The room of another hotel.
        '/en/hotels/stillwater/rooms/studio',
        '/en/destinations/unknown',
        '/en/journal/unknown',
        '/en/journal/what-the-snow-does-to-sound',
    ]) {
        test(`should show message for ${path}`, async ({ page }) => {
            await page.goto(path);

            await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing here');
        });

        test(`should return 404 for ${path}`, { tag: '@server' }, async ({ request }) => {
            const response = await request.get(path);

            expect(response.status()).toBe(404);
        });
    }

    for (const path of [
        '/en',
        '/en/hotels',
        '/en/hotels/terrace-house',
        '/en/hotels/terrace-house/rooms/family-cabin',
        '/en/destinations',
        '/en/destinations/europe',
        '/en/journal',
        '/en/journal/the-first-hour-of-the-day',
        '/en/about',
    ]) {
        test(`should load images and fit the screen: ${path}`, async ({ page }) => {
            await page.goto(path);

            for (const image of await page.locator('main img').all()) {
                await image.scrollIntoViewIfNeeded();
                await expect.poll(() => image.evaluate((x: HTMLImageElement) => x.naturalWidth)).toBeGreaterThan(0);
            }

            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

            expect(overflow).toBeLessThanOrEqual(0);
        });
    }
});

test.describe('Settings', () => {
    test('should show contact details in current language', async ({ page }) => {
        await page.goto('/de');

        await expect(page.getByRole('banner').getByRole('link', { name: 'Quiet Hours' })).toBeVisible();
        await expect(page.getByRole('contentinfo')).toContainText('Die Hotels sind erfunden.');
        await expect(page.getByRole('contentinfo').getByRole('link', { name: 'hello@example.com' })).toHaveAttribute(
            'href',
            'mailto:hello@example.com',
        );
        await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Instagram' })).toBeVisible();
    });
});

test.describe('Hotels', () => {
    test('should filter by amenity and price', async ({ page }) => {
        await page.goto('/en/hotels');

        await expect(hotels(page)).toHaveCount(3);

        await page.locator('[name=amenity]').selectOption('breakfast');
        await page.locator('[name=maxPrice]').selectOption('200');
        await page.getByRole('button', { name: 'Show hotels' }).click();

        await expect(page).toHaveURL(/amenity=breakfast&maxPrice=200/);
        await expect(hotels(page)).toHaveText(['Stillwater', 'The Birch Rooms']);

        await page.getByRole('link', { name: 'Clear filters' }).click();

        await expect(hotels(page)).toHaveCount(3);
        await expect(page.locator('[name=amenity]')).toHaveValue('');
        await expect(page.locator('[name=maxPrice]')).toHaveValue('');
    });

    test('should show message if no hotel matches', async ({ page }) => {
        await page.goto('/en/hotels?amenity=pool&maxPrice=175');

        await expect(page.getByText('No hotel matches these filters.')).toBeVisible();
    });

    test('should show rooms in current language', async ({ page }) => {
        await page.goto('/de/hotels/terrace-house');

        await expect(page.getByRole('row')).toHaveCount(4);
        await expect(page.getByRole('row').nth(3)).toContainText('Familienhütte');
    });

    test('should show amenities in current language', async ({ page }) => {
        await page.goto('/de/hotels');

        await expect(page.locator('[name=amenity] option')).toHaveText([
            'Egal',
            'Frühstück',
            'Hunde willkommen',
            'Parkplatz',
            'Pool',
            'Restaurant',
            'Sauna',
        ]);

        await page.goto('/de/hotels/the-birch-rooms');

        await expect(page.getByText('Hunde willkommen')).toBeVisible();
        await expect(page.getByText('Parkplatz')).toHaveCount(0);
    });

    test('should show room with other rooms', async ({ page }) => {
        await page.goto('/en/hotels/terrace-house');
        await page.getByRole('link', { name: 'Family cabin' }).click();

        await expect(page).toHaveURL(/\/en\/hotels\/terrace-house\/rooms\/family-cabin$/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Family cabin');
        await expect(page.getByText('52 m², 5 Guests')).toBeVisible();
        await expect(page.getByRole('row')).toHaveCount(3);

        await page.getByRole('navigation', { name: 'Path' }).getByRole('link', { name: 'Terrace House' }).click();

        await expect(page).toHaveURL(/\/en\/hotels\/terrace-house$/);
    });
});

test.describe('Offers', () => {
    test('should show valid offers on home page', async ({ page }) => {
        await page.goto('/en');

        // The third offer has ended.
        await expect(offers(page)).toHaveText(['Seven nights', 'Midweek quiet']);

        await page.getByTestId('offer').getByRole('link', { name: 'Stillwater' }).click();

        await expect(page).toHaveURL(/\/en\/hotels\/stillwater$/);
        await expect(offers(page)).toHaveText(['Midweek quiet']);
    });
});

test.describe('Destinations', () => {
    test('should show tree', async ({ page }) => {
        await page.goto('/en');
        await page.getByRole('banner').getByRole('link', { name: 'Destinations' }).click();

        await expect(page).toHaveURL(/\/en\/destinations$/);
        await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(['Europe', 'North America']);

        // Bregenz is part of Austria.
        await expect(page.locator('main li li').getByRole('link')).toHaveText(['Bregenz', 'London', 'Valle de Guadalupe']);
    });

    test('should show hotels and posts of all levels', async ({ page }) => {
        await page.goto('/de/destinations/europe');

        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Europa');
        await expect(hotels(page)).toHaveText(['Stillwater', 'The Birch Rooms']);
        await expect(posts(page)).toHaveCount(3);

        await page.getByRole('main').getByRole('link', { name: 'Österreich' }).click();

        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Österreich');
        await expect(hotels(page)).toHaveText(['Stillwater']);
    });

    test('should show path to destination of hotel', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');
        await page.getByRole('link', { name: 'Bregenz, Austria' }).click();

        await expect(page).toHaveURL(/\/en\/destinations\/bregenz$/);
        await expect(page.getByRole('navigation', { name: 'Path' }).getByRole('link')).toHaveText(['Destinations', 'Europe', 'Austria']);
    });
});

test.describe('Reviews', () => {
    test('should show published reviews with average', async ({ page }) => {
        await page.goto('/en/hotels/the-birch-rooms');

        // The second review of this hotel is a draft.
        await expect(page.getByTestId('review')).toHaveCount(1);
        await expect(page.getByTestId('review')).toContainText('Amira');
        await expect(page.getByTestId('rating').first()).toContainText('4.0 out of 5, 1 review');
    });

    test('should show errors and keep values', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');
        await page.getByText('Write a review').click();

        const form = getReviewForm(page);

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=text]').fill('Look at https://example.com');
        await form.getByRole('button', { name: 'Send review' }).click();

        await expect(form.getByText('Choose 1 to 5 stars.')).toBeVisible();
        await expect(form.getByText('Enter 10 to 1000 characters without links.')).toBeVisible();
        await expect(form.locator('[name=name]')).toHaveValue('Test Guest');
        await expect(form.locator('[name=text]')).toHaveValue('Look at https://example.com');
    });

    test('should not show new review before it is published', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');
        await page.getByText('Write a review').click();

        const form = getReviewForm(page);

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=rating][value="4"]').check();
        await form.locator('[name=text]').fill('Created by a test.');
        await form.getByRole('button', { name: 'Send review' }).click();

        await expect(page.getByRole('status')).toContainText('Your review appears after we have read it.');

        await page.reload();

        await expect(page.getByTestId('review')).toHaveCount(2);
    });
});

test.describe('Booking', () => {
    test('should show errors and keep values', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');

        const form = page.locator('#booking');

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=email]').fill('invalid');
        await form.locator('[name=arrival]').fill(getDate(5));
        await form.locator('[name=departure]').fill(getDate(3));
        await form.locator('[name=guests]').fill('9');
        await page.getByRole('button', { name: 'Send request' }).click();

        await expect(page.getByText('Enter a valid email address.')).toBeVisible();
        await expect(page.getByText('Choose a date after the arrival.')).toBeVisible();
        await expect(page.getByText('Enter 1 to 8 guests.')).toBeVisible();
        await expect(form.locator('[name=name]')).toHaveValue('Test Guest');
        await expect(form.locator('[name=arrival]')).toHaveValue(getDate(5));
        await expect(form.locator('[name=guests]')).toHaveValue('9');
    });

    test('should send request', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');

        const form = page.locator('#booking');

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=email]').fill('guest@example.com');
        await form.locator('[name=arrival]').fill(getDate(3));
        await form.locator('[name=departure]').fill(getDate(5));
        await form.locator('[name=message]').fill('Created by a test.');
        await page.getByRole('button', { name: 'Send request' }).click();

        await expect(page.getByRole('status')).toContainText('Request sent.');
    });

    test('should send request for room', async ({ page }) => {
        await page.goto('/de/hotels/stillwater/rooms/garden-room');

        const form = page.locator('#booking');

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=email]').fill('guest@example.com');
        await form.locator('[name=arrival]').fill(getDate(3));
        await form.locator('[name=departure]').fill(getDate(5));
        await form.getByRole('button', { name: 'Anfrage senden' }).click();

        await expect(page.getByRole('status')).toContainText('Anfrage gesendet.');
    });
});

test.describe('Forms without JavaScript', { tag: '@server' }, () => {
    test.use({ javaScriptEnabled: false });

    test('should show errors of booking and keep values', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');

        const form = page.locator('#booking');

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=email]').fill('invalid');
        await form.getByRole('button', { name: 'Send request' }).click();

        await expect(form.getByText('Enter a valid email address.')).toBeVisible();
        await expect(form.locator('[name=name]')).toHaveValue('Test Guest');
    });

    test('should send review', async ({ page }) => {
        await page.goto('/en/hotels/stillwater');
        await page.getByText('Write a review').click();

        const form = getReviewForm(page);

        await form.locator('[name=name]').fill('Test Guest');
        await form.locator('[name=rating][value="5"]').check();
        await form.locator('[name=text]').fill('Created by a test.');
        await form.getByRole('button', { name: 'Send review' }).click();

        await expect(page.getByText('Your review appears after we have read it.')).toBeAttached();
    });
});

test.describe('Journal', () => {
    test('should show pages with newest posts first', async ({ page }) => {
        await page.goto('/en/journal');

        await expect(posts(page)).toHaveCount(4);
        await expect(posts(page).first()).toHaveText('The first hour of the day');

        await page.getByRole('link', { name: 'Older posts' }).click();

        await expect(posts(page)).toHaveText(['Why our rooms have no television']);
        await expect(page.getByRole('link', { name: 'Older posts' })).toHaveCount(0);
    });

    test('should filter by category', async ({ page }) => {
        await page.goto('/en/journal');
        await page.getByRole('link', { name: 'Food', exact: true }).click();

        await expect(posts(page)).toHaveText(['Cooking with what the valley has']);
    });

    test('should search', async ({ page }) => {
        await page.goto('/en/journal');
        await page.getByRole('searchbox').fill('embers');
        await page.getByRole('button', { name: 'Search' }).click();

        await expect(posts(page)).toHaveText(['Cooking with what the valley has']);
    });

    test('should show message if nothing is found', async ({ page }) => {
        await page.goto('/en/journal?search=xylophone');

        await expect(page.getByText('No post found.')).toBeVisible();
    });

    test('should show post with author, sections and related posts', async ({ page }) => {
        await page.goto('/en/journal/the-first-hour-of-the-day');

        await expect(page.getByText('By Mara Lindqvist, Editor')).toBeVisible();
        await expect(page.getByRole('heading', { name: 'No talking before eight' })).toBeVisible();
        await expect(page.locator('blockquote')).toHaveCount(1);
        await expect(hotels(page)).toHaveText(['Stillwater']);
        await expect(posts(page)).toHaveText(['A slow walk through Southwark']);
    });

    test('should show hotels inside of texts', async ({ page }) => {
        await page.goto('/de/journal/the-first-hour-of-the-day');

        const text = page.getByText('Um sechs ist die Halle von');

        await expect(text.getByRole('link', { name: 'Stillwater' })).toHaveAttribute('href', '/de/hotels/stillwater');
        await expect(page.getByTestId('hotel')).toContainText('Bregenz, Österreich');
        await expect(page.locator('main a[href^="content:"]')).toHaveCount(0);

        await hotels(page).getByRole('link').click();

        await expect(page).toHaveURL(/\/de\/hotels\/stillwater$/);
    });

    test('should show photo with notes', async ({ page }) => {
        await page.goto('/en/journal/the-first-hour-of-the-day');

        const section = page.getByTestId('photo-notes');

        await expect(section.getByRole('heading', { level: 3 })).toHaveText(['The timber screen', 'The best seat', 'Twenty-nine degrees']);
        await expect(section.getByRole('link', { name: 'Stillwater' })).toHaveAttribute('href', '/en/hotels/stillwater');

        await section.getByRole('link', { name: 'The best seat' }).click();

        await expect(section.locator('li:target')).toContainText('Taken from half past six.');
    });

    test('should provide feed', { tag: '@server' }, async ({ request }) => {
        const response = await request.get('/de/journal/rss.xml');
        const text = await response.text();

        expect(response.headers()['content-type']).toContain('xml');
        expect(text.match(/<item>/g)).toHaveLength(5);
        expect(text).toContain('Die erste Stunde des Tages');
    });
});

test.describe('Search engines', () => {
    test('should provide sitemap', { tag: '@server' }, async ({ request }) => {
        const text = await (await request.get('/sitemap.xml')).text();

        expect(text).toContain('/en/hotels/stillwater</loc>');
        expect(text).toContain('/en/hotels/stillwater/rooms/garden-room</loc>');
        expect(text).toContain('/de/destinations/europe</loc>');
        expect(text).toContain('/de/journal/ninety-years-of-ink</loc>');
        expect(text).not.toContain('/home');
    });

    test('should provide title and description', async ({ page }) => {
        await page.goto('/en/journal/ninety-years-of-ink');

        await expect(page).toHaveTitle('Ninety years of ink – Quiet Hours');
        await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.+/);
    });

    test('should provide metadata for other websites', { tag: '@server' }, async ({ page }) => {
        await page.goto('/en/journal/ninety-years-of-ink');

        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /width=1200/);
        await expect(page.locator('link[rel=alternate][hreflang=de]')).toHaveAttribute('href', /\/de\/journal\/ninety-years-of-ink$/);
    });
});

test.describe('Preview', { tag: '@server' }, () => {
    test('should reject wrong secret', async ({ request }) => {
        const response = await request.get('/api/preview?secret=wrong&path=/en');

        expect(response.status()).toBe(401);
    });

    test('should show drafts only in preview', async ({ page }) => {
        const url = '/en/journal/what-the-snow-does-to-sound';

        expect((await page.goto(url))?.status()).toBe(404);

        await page.goto(`/api/preview?secret=${PREVIEW_SECRET}&path=${url}`);

        await expect(page).toHaveURL(url);
        await expect(page.getByText('You see drafts.')).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('What the snow does to sound');

        await page.getByRole('link', { name: 'Leave preview' }).click();

        await expect(page.getByText('You see drafts.')).toHaveCount(0);

        expect((await page.goto(url))?.status()).toBe(404);
    });

    test('should provide edit links only in preview', async ({ page }) => {
        const url = '/en/journal/the-first-hour-of-the-day';

        await page.goto(url);

        await expect(page.locator('[squidex-token]')).toHaveCount(0);

        await page.goto(`/api/preview?secret=${PREVIEW_SECRET}&path=${url}`);

        // The post, the hotel in the text, the related post and the related draft.
        await expect(page.locator('[squidex-token]')).toHaveCount(4);
        await expect(page.locator('script[src$="/scripts/embed-sdk.js"]')).toHaveCount(1);
    });

    test('should provide changes only in preview', async ({ page }) => {
        await page.goto('/en');

        const getStatus = () =>
            page.evaluate(async () => {
                const controller = new AbortController();
                const response = await fetch('/api/preview/live', { signal: controller.signal });

                controller.abort();
                return response.status;
            });

        expect(await getStatus()).toBe(401);

        await page.goto(`/api/preview?secret=${PREVIEW_SECRET}&path=/en`);

        expect(await getStatus()).toBe(200);
    });

    test('should redirect from ID of hotel to its address', async ({ page }) => {
        const path = '/en/hotels/3039a2a8-81f0-4cbb-b83a-9bd05d97fe3c/rooms/garden-room';

        await page.goto(`/api/preview?secret=${PREVIEW_SECRET}&path=${path}`);

        await expect(page).toHaveURL(/\/en\/hotels\/stillwater\/rooms\/garden-room$/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Garden room');
    });

    for (const path of ['https://example.com', '//example.com', '/\\example.com', '/.//example.com']) {
        test(`should not redirect to ${path}`, async ({ request, baseURL }) => {
            const response = await request.get(`/api/preview?secret=${PREVIEW_SECRET}&path=${encodeURIComponent(path)}`, {
                maxRedirects: 0,
            });

            expect(new URL(response.headers()['location'], baseURL).host).toBe(new URL(baseURL!).host);
        });
    }
});

test.describe('Webhook', { tag: '@server' }, () => {
    const body = '{ "schema": "posts" }';

    test('should accept valid signature', async ({ request }) => {
        const signature = createHash('sha256')
            .update(body + REVALIDATE_SECRET)
            .digest('base64');
        const response = await request.post('/api/revalidate', { data: Buffer.from(body), headers: { 'X-Signature': signature } });

        expect(response.status()).toBe(200);
    });

    test('should accept schema that is not used by the website', async ({ request }) => {
        const other = JSON.stringify({ schema: 'booking-requests' });
        const signature = createHash('sha256')
            .update(other + REVALIDATE_SECRET)
            .digest('base64');
        const response = await request.post('/api/revalidate', { data: Buffer.from(other), headers: { 'X-Signature': signature } });

        expect(response.status()).toBe(200);
    });

    for (const signature of ['', 'invalid', createHash('sha256').update(body).digest('base64')]) {
        test(`should reject signature "${signature}"`, async ({ request }) => {
            const response = await request.post('/api/revalidate', { data: Buffer.from(body), headers: { 'X-Signature': signature } });

            expect(response.status()).toBe(401);
        });
    }
});

test.describe('Editor', () => {
    test('should load SDK from Squidex', async ({ page }) => {
        await page.goto('/editor/photo-notes.html');

        await expect(page.getByRole('button', { name: 'Select photo' })).toBeVisible();
    });

    test('should provide dashboard for hotels', async ({ page }) => {
        await page.goto('/editor/hotel-dashboard.html');

        await expect(page.getByRole('heading', { name: 'Open booking requests' })).toBeVisible();
    });
});

function getReviewForm(page: Page) {
    return page.locator('#reviews form');
}
