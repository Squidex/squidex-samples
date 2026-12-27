import type { Article } from '@/lib/content';
import { RichText } from './RichText';

export function ArticleView({ article, showDate }: { article: Article; showDate?: boolean }) {
    return (
        <article>
            <h1>{article.title}</h1>

            {showDate && <PostDate date={article.created} />}

            <RichText html={article.text} />
        </article>
    );
}

export function PostDate({ date }: { date: Date }) {
    return (
        <time dateTime={date.toISOString()}>
            {date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}
        </time>
    );
}
