import { useLocation } from 'react-router';
import type { Locale } from '../lib/i18n';

export function LanguageLink({ locale, label }: { locale: Locale; label: string }) {
    const other = locale === 'en' ? 'de' : 'en';

    return (
        <a href={useLocation().pathname.replace(/^\/\w+/, `/${other}`)} hrefLang={other} lang={other} className='link link-hover'>
            {label}
        </a>
    );
}
