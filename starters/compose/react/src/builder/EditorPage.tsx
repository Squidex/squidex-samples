import '@puckeditor/core/puck.css';

import { Puck, walkTree } from '@puckeditor/core';
import { useEffect, useMemo, useState } from 'react';
import { ASSETS_URL, getHotels, type Hotel, type PageContent } from '../lib/content';
import { config, type Layout } from './config';
import { PageView } from './PageView';
import { type Dialogs, DialogsContext } from './pickers';
import { useSquidexField } from './squidex-field';

const EMPTY_LAYOUT: Layout = { content: [], root: {} };

// Squidex shows this page as editor for the field "content" of the schema "pages".
export function EditorPage() {
    const { changeValue, field, isDisabled, isFullscreen, isReady, value } = useSquidexField();
    const [hotels, setHotels] = useState<Hotel[]>([]);

    const layout = value?.layout ?? EMPTY_LAYOUT;

    // Use a string, so that the hotels are only loaded again when another hotel has been selected.
    const hotelIds = value?.hotels.join() ?? '';

    useEffect(() => {
        if (hotelIds) {
            getHotels(hotelIds.split(',')).then(setHotels, console.error);
        }
    }, [hotelIds]);

    const metadata = useMemo(() => ({ assetsUrl: ASSETS_URL, hotels }), [hotels]);

    const dialogs = useMemo<Dialogs>(
        () => ({
            pickHotel: callback => field?.pickContents(['hotels'], x => x?.[0] && callback(x[0].id)),
            pickPhoto: callback => field?.pickAssets(x => x?.[0] && callback(x[0].id)),
        }),
        [field],
    );

    if (!field || !isReady) {
        return <p className='p-4'>This page is an editor. Open it in Squidex.</p>;
    }

    if (!isFullscreen) {
        return (
            <div className='rounded-box border border-base-300'>
                <div className='border-b border-base-300 p-3'>
                    <button type='button' className='btn btn-primary btn-sm' disabled={isDisabled} onClick={field.toggleFullscreen}>
                        Edit page
                    </button>
                </div>

                {/* The preview has no links or buttons that can be clicked. */}
                <div className='max-h-[40rem] overflow-y-auto' inert>
                    <PageView layout={layout} hotels={hotels} />
                </div>
            </div>
        );
    }

    return (
        <DialogsContext value={dialogs}>
            <Puck
                config={config}
                data={layout}
                height='100vh'
                metadata={metadata}
                onChange={x => changeValue(createValue(x))}
                overrides={{
                    // The page is saved with the button in Squidex.
                    headerActions: () => (
                        <button type='button' className='btn btn-primary btn-sm' onClick={field.toggleFullscreen}>
                            Done
                        </button>
                    ),
                }}
            />
        </DialogsContext>
    );
}

function createValue(layout: Layout): PageContent {
    const hotels = new Set<string>();
    const photos = new Set<string>();

    walkTree(layout, config, components => {
        for (const { props } of components) {
            if ('hotelId' in props && props.hotelId) {
                hotels.add(props.hotelId);
            }

            if ('photoId' in props && props.photoId) {
                photos.add(props.photoId);
            }
        }

        return components;
    });

    return { layout, hotels: [...hotels], photos: [...photos] };
}
