import Link from 'next/link';

export function Breadcrumb({ label, links }: { label: string; links: { name: string; href: string }[] }) {
    return (
        <nav aria-label={label} className='breadcrumbs mb-6 py-0 text-base'>
            <ol>
                {links.map(({ name, href }) => (
                    <li key={href}>
                        <Link href={href}>{name}</Link>
                    </li>
                ))}
            </ol>
        </nav>
    );
}
