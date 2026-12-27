import sanitizeHtml from 'sanitize-html';

const OPTIONS: sanitizeHtml.IOptions = {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
};

export function RichText({ html }: { html: string }) {
    return (
        <div className='rich-text' dangerouslySetInnerHTML={{ __html: sanitizeHtml(html, OPTIONS) }} />
    );
}
