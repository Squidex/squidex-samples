import { isRouteErrorResponse, Link, useParams, useRouteError } from 'react-router';
import { Metadata } from '../components/Metadata';
import { getMessages, toLocale } from '../lib/i18n';

export function ErrorPage() {
    const error = useRouteError();
    const locale = toLocale(useParams().locale);
    const messages = getMessages(locale).notFound;

    if (!isRouteErrorResponse(error)) {
        return (
            <p role='alert' className='container-page py-10'>
                {error instanceof Error ? error.message : String(error)}
            </p>
        );
    }

    return (
        <>
            <Metadata title={messages.title} />

            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.text}</p>
            <Link to={`/${locale}`} className='btn btn-primary mt-8 text-base'>
                {messages.link}
            </Link>
        </>
    );
}
