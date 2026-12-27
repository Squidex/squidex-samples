import type { Config, Data, Slot } from '@puckeditor/core';
import type { ReactNode } from 'react';
import { HotelCard, Hero, Quote, Photo } from './components';
import { HotelPicker, PhotoPicker } from './pickers';

const SPLITS = {
    equal: 'md:grid-cols-2',
    left: 'md:grid-cols-[2fr_1fr]',
    right: 'md:grid-cols-[1fr_2fr]',
};

export type Components = {
    Hero: { title: string; text: string; photoId?: string; linkText: string; linkUrl: string };
    Text: { text: ReactNode };
    Photo: { photoId?: string; caption: string };
    Hotel: { hotelId?: string };
    Quote: { text: string; source: string };
    Columns: { split: keyof typeof SPLITS; left: Slot; right: Slot };
};

export type Layout = Data<Components>;

// The website and the page builder use the same components, so the editor shows the real page.
export const config: Config<Components> = {
    root: {
        // The title is a normal field in Squidex.
        fields: {},
        render: ({ children }) => <div className='pb-12'>{children}</div>,
    },
    components: {
        Hero: {
            fields: {
                title: { type: 'text', label: 'Title', contentEditable: true },
                text: { type: 'textarea', label: 'Text', contentEditable: true },
                photoId: { type: 'custom', render: PhotoPicker },
                linkText: { type: 'text', label: 'Text of the button' },
                linkUrl: { type: 'text', label: 'Address of the button' },
            },
            defaultProps: { title: 'Title', text: 'Text', linkText: '', linkUrl: '' },
            render: ({ puck, ...props }) => <Hero {...props} metadata={puck.metadata} />,
        },
        Text: {
            fields: {
                text: { type: 'richtext', label: 'Text', contentEditable: true },
            },
            defaultProps: { text: '<p>Text</p>' },
            render: ({ text }) => <div className='section text-content'>{text}</div>,
        },
        Photo: {
            fields: {
                photoId: { type: 'custom', render: PhotoPicker },
                caption: { type: 'text', label: 'Caption', contentEditable: true },
            },
            defaultProps: { caption: '' },
            render: ({ puck, photoId, caption }) => (
                <figure className='section'>
                    <Photo id={photoId} metadata={puck.metadata} alt='' className='aspect-3/2 rounded-box' />
                    {caption && <figcaption className='mt-2 text-sm text-base-content/70'>{caption}</figcaption>}
                </figure>
            ),
        },
        Hotel: {
            fields: {
                hotelId: { type: 'custom', render: HotelPicker },
            },
            render: ({ puck, hotelId }) => <HotelCard hotelId={hotelId} isEditing={puck.isEditing} metadata={puck.metadata} />,
        },
        Quote: {
            fields: {
                text: { type: 'textarea', label: 'Text', contentEditable: true },
                source: { type: 'text', label: 'Source', contentEditable: true },
            },
            defaultProps: { text: 'Text', source: '' },
            render: ({ text, source }) => <Quote text={text} source={source} />,
        },
        Columns: {
            fields: {
                split: {
                    type: 'radio',
                    label: 'Width',
                    options: [
                        { label: 'Equal', value: 'equal' },
                        { label: 'Left is wider', value: 'left' },
                        { label: 'Right is wider', value: 'right' },
                    ],
                },
                left: { type: 'slot', disallow: ['Columns', 'Hero'] },
                right: { type: 'slot', disallow: ['Columns', 'Hero'] },
            },
            defaultProps: { split: 'equal', left: [], right: [] },
            render: ({ split, left: Left, right: Right }) => (
                <div className={`section grid gap-10 [&_.section]:max-w-none [&_.section]:p-0 ${SPLITS[split]}`}>
                    <Left className='flex flex-col gap-8' minEmptyHeight={120} />
                    <Right className='flex flex-col gap-8' minEmptyHeight={120} />
                </div>
            ),
        },
    },
};
