export function Metadata({ title, description }: { title: string; description?: string }) {
    return (
        <>
            <title>{`${title} – Quiet Hours`}</title>

            {description && <meta name='description' content={description} />}
        </>
    );
}
