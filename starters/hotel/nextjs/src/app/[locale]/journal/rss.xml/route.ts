import { getPosts } from '@/lib/content';
import { getMessages, toLocale } from '@/lib/i18n';
import { SITE_URL } from '@/lib/squidex';

export const revalidate = 60;

export async function GET(_: Request, { params }: RouteContext<'/[locale]/journal/rss.xml'>) {
    const locale = toLocale((await params).locale);
    const messages = getMessages(locale).journal;
    const { items } = await getPosts(locale, { take: 20 });

    const feed = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
<channel>
<title>Quiet Hours – ${escape(messages.title)}</title>
<link>${SITE_URL}/${locale}/journal</link>
<description>${escape(messages.intro)}</description>
<language>${locale}</language>
${items
    .map(
        post => `<item>
<title>${escape(post.title)}</title>
<link>${SITE_URL}/${locale}/journal/${post.slug}</link>
<guid>${SITE_URL}/${locale}/journal/${post.slug}</guid>
<pubDate>${new Date(post.published).toUTCString()}</pubDate>
<description>${escape(post.summary)}</description>
</item>`,
    )
    .join('\n')}
</channel>
</rss>`;

    return new Response(feed, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}

function escape(value: string) {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
