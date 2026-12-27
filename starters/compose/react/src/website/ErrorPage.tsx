import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function ErrorPage() {
    const error = useRouteError();

    if (!isRouteErrorResponse(error)) {
        return (
            <p role='alert' className='container-page py-10'>
                {error instanceof Error ? error.message : String(error)}
            </p>
        );
    }

    return (
        <div className='container-page py-12'>
            <title>Page not found – Quiet Hours</title>

            <h1 className='heading text-4xl md:text-5xl'>Page not found</h1>
            <p className='mt-4 text-xl'>The page does not exist or is not published.</p>
            <Link to='/' className='btn btn-primary mt-8 text-base'>
                Go to the start page
            </Link>
        </div>
    );
}
