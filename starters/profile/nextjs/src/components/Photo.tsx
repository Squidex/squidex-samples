import { getSetting, SQUIDEX_URL } from '@/lib/squidex';

interface Props {
    ids?: string[];
    alt: string;
    className?: string;
    height: number;
    mode?: 'Crop' | 'Pad';
    width: number;
}

export function Photo({ ids, alt, className, height, mode = 'Crop', width }: Props) {
    const id = ids?.[0];

    const getUrl = (scale: number) => {
        return `${SQUIDEX_URL}/api/assets/${getSetting('SQUIDEX_APP_NAME')}/${id}?width=${width * scale}&height=${height * scale}&mode=${mode}&auto=true`;
    };

    return (
        <img
            src={id ? getUrl(1) : '/images/placeholder.jpg'}
            srcSet={id ? `${getUrl(1)}, ${getUrl(2)} 2x` : undefined}
            width={width}
            height={height}
            alt={alt}
            className={`object-cover ${className}`}
        />
    );
}
