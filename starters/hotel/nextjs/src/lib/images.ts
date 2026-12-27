import 'server-only';

import { getSetting, SQUIDEX_URL } from './squidex';

export function getImageUrl(id: string, width: number, height?: number) {
    const size = height ? `width=${width}&height=${height}&mode=Crop` : `width=${width}&mode=Max`;

    return `${SQUIDEX_URL}/api/assets/${getSetting('SQUIDEX_APP_NAME')}/${id}?${size}&auto=true`;
}
