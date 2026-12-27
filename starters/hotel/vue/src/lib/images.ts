import { SQUIDEX_APP_NAME, SQUIDEX_URL } from './squidex';

export function getImageUrl(id: string, width: number) {
    return `${SQUIDEX_URL}/api/assets/${SQUIDEX_APP_NAME}/${id}?width=${width}&mode=Max&auto=true`;
}
