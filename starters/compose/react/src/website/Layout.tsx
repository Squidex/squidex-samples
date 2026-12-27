import { NavLink, Outlet, ScrollRestoration, useLoaderData } from 'react-router';
import { getMenu } from '../lib/content';

export function Layout() {
    const menu = useLoaderData<typeof getMenu>();

    return (
        <>
            <ScrollRestoration />

            <header className='container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6'>
                <NavLink to='/' className='mr-auto font-display text-2xl'>
                    Quiet Hours
                </NavLink>

                <nav className='flex flex-wrap gap-x-6 gap-y-1'>
                    {menu.map(page => (
                        <NavLink key={page.slug} to={`/${page.slug}`} className='link link-hover aria-[current=page]:underline'>
                            {page.title}
                        </NavLink>
                    ))}
                </nav>
            </header>

            <main className='grow'>
                <Outlet />
            </main>

            <footer className='bg-neutral py-10 text-neutral-content'>
                <div className='container-page flex flex-wrap justify-between gap-4'>
                    <p>Quiet Hours is a fictional hotel group.</p>
                    <p>
                        Content by{' '}
                        <a href='https://squidex.io' className='link'>
                            Squidex
                        </a>
                    </p>
                </div>
            </footer>
        </>
    );
}
