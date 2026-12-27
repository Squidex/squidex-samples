import Link from 'next/link';
import { PostDate } from '@/components/ArticleView';
import { getPosts } from '@/lib/content';

export default async function PostsPage() {
    const posts = await getPosts();

    if (posts.length === 0) {
        return <p>No posts yet. Create and publish the first one in Squidex.</p>;
    }

    return (
        <ul className='posts'>
            {posts.map(post => (
                <li key={post.id}>
                    <h2>
                        <Link href={`/posts/${post.slug}`}>{post.title}</Link>
                    </h2>

                    <PostDate date={post.created} />
                </li>
            ))}
        </ul>
    );
}
