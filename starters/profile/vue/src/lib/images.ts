import { SQUIDEX_APP_NAME, SQUIDEX_URL } from './squidex';

export function getImageUrl(id: string, width: number, height: number, mode: 'Crop' | 'Pad') {
    return `${SQUIDEX_URL}/api/assets/${SQUIDEX_APP_NAME}/${id}?width=${width}&height=${height}&mode=${mode}&auto=true`;
}
