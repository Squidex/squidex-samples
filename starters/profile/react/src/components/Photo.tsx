import { getImageUrl } from '../lib/images';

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

    const getUrl = (scale: number) => getImageUrl(id!, width * scale, height * scale, mode);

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
