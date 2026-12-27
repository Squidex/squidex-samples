import { getImageUrl } from '../lib/images';

interface Props {
    id?: string;
    alt: string;
    className?: string;
    eager?: boolean;
    sizes: string;
}

export function Photo({ id, alt, className, eager, sizes }: Props) {
    if (!id) {
        return <div className={`bg-base-200 ${className}`} />;
    }

    return (
        <img
            src={getImageUrl(id, 800)}
            srcSet={[400, 800, 1600].map(x => `${getImageUrl(id, x)} ${x}w`).join(', ')}
            sizes={sizes}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            className={`w-full object-cover ${className}`}
        />
    );
}
