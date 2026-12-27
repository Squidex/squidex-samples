import { Render } from '@puckeditor/core/rsc';
import { ASSETS_URL, type Hotel } from '../lib/content';
import { config, type Layout } from './config';

export function PageView({ layout, hotels }: { layout: Layout; hotels: Hotel[] }) {
    return <Render config={config} data={layout} metadata={{ assetsUrl: ASSETS_URL, hotels }} />;
}
