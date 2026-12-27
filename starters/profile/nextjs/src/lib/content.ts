import 'server-only';

import { cache } from 'react';
import { getClient } from './squidex';

export interface Basics {
    firstName: string;
    lastName: string;
    profession: string;
    summary?: string;
    image?: string[];
    githubLink?: string;
    blogLink?: string;
    twitterLink?: string;
    linkedInLink?: string;
    emailAddress?: string;
    legalTerms?: string;
}

export interface Project {
    id: string;
    name: string;
    description: string;
    image?: string[];
    label?: string;
    link?: string;
    year: number;
}

export interface Experience {
    id: string;
    position: string;
    company: string;
    logo?: string[];
    from: string;
    to?: string;
}

export interface Education {
    id: string;
    degree: string;
    school: string;
    logo?: string[];
    from: string;
    to?: string;
}

export interface Skill {
    id: string;
    name: string;
    experience: string;
}

export interface Publication {
    id: string;
    name: string;
    description?: string;
    cover?: string[];
    link?: string;
}

// The metadata and the page need the same content, so load it only once per request.
export const getBasics = cache(async () => {
    const [basics] = await getContents<Basics>('basics');

    return basics ?? { firstName: '', lastName: '', profession: '' };
});

export function getProjects() {
    return getContents<Project>('projects', 'data/year/iv desc');
}

export function getExperience() {
    return getContents<Experience>('experience', 'data/from/iv desc');
}

export function getEducation() {
    return getContents<Education>('education', 'data/from/iv desc');
}

export function getSkills() {
    return getContents<Skill>('skills', 'data/name/iv asc');
}

export function getPublications() {
    return getContents<Publication>('publications');
}

async function getContents<T>(schema: string, orderby?: string) {
    // Flatten returns "name": "..." instead of "name": { "iv": "..." }.
    const { items } = await getClient().contents.getContents(schema, { flatten: true, $orderby: orderby });

    return items.map(x => ({ ...x.data, id: x.id }) as T);
}
