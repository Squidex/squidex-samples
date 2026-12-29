const ALLOWED_TAGS = new Set([
    'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'dd', 'del', 'details', 'div', 'dl', 'dt',
    'em', 'figcaption', 'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'input', 'ins',
    'kbd', 'li', 'mark', 'ol', 'p', 'pre', 's', 'small', 'span', 'strong', 'sub', 'summary', 'sup',
    'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
]);

// Elements that are removed together with their content.
const DROPPED_TAGS = new Set([
    'base', 'embed', 'form', 'frame', 'frameset', 'iframe', 'link', 'math', 'meta', 'noscript', 'object',
    'script', 'style', 'svg', 'template', 'textarea', 'title',
]);

const ALLOWED_ATTRIBUTES = new Set([
    'align', 'alt', 'checked', 'colspan', 'disabled', 'height', 'href', 'lang', 'rowspan', 'src',
    'start', 'title', 'type', 'width',
]);

const URL_ATTRIBUTES = new Set(['href', 'src']);

// Allow a few schemes and relative URLs, which have no scheme before the first ":".
const SAFE_URL = /^(?:https?:|mailto:|tel:|data:image\/(?:png|gif|jpe?g|webp);|[^a-z]|[a-z][a-z0-9+.-]*(?:[^a-z0-9+.\-:]|$))/i;

export function sanitizeHtml(html: string) {
    // DOMParser creates an inert document: scripts do not run and resources are not loaded.
    const document = new DOMParser().parseFromString(html, 'text/html');

    sanitizeNode(document.body);

    return document.body.innerHTML;
}

function sanitizeNode(parent: Element) {
    for (const child of Array.from(parent.childNodes)) {
        if (child.nodeType === Node.TEXT_NODE) {
            continue;
        }

        if (!(child instanceof Element)) {
            child.remove();
            continue;
        }

        const tagName = child.tagName.toLowerCase();

        if (DROPPED_TAGS.has(tagName)) {
            child.remove();
            continue;
        }

        sanitizeNode(child);

        if (!ALLOWED_TAGS.has(tagName)) {
            // Keep the content of unknown elements, but not the element itself.
            child.replaceWith(...Array.from(child.childNodes));
            continue;
        }

        sanitizeAttributes(child);
    }
}

function sanitizeAttributes(element: Element) {
    for (const attribute of Array.from(element.attributes)) {
        const name = attribute.name.toLowerCase();

        if (!ALLOWED_ATTRIBUTES.has(name)) {
            element.removeAttribute(attribute.name);
            continue;
        }

        if (!URL_ATTRIBUTES.has(name)) {
            continue;
        }

        // Browsers ignore whitespace and control characters in the scheme, e.g. "java\tscript:".
        // eslint-disable-next-line no-control-regex
        const url = attribute.value.replace(/[\u0000- \u007f-\u009f]/g, '');

        if (!SAFE_URL.test(url)) {
            element.removeAttribute(attribute.name);
        }
    }

    if (element.tagName.toLowerCase() === 'a') {
        element.setAttribute('rel', 'noopener noreferrer');
    }
}
