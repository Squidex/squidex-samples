export function setMetadata(title: string, description = '') {
    document.title = `${title} – Quiet Hours`;
    document.querySelector('meta[name=description]')?.setAttribute('content', description);
}
