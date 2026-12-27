import { environment } from '../environments/environment';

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

export interface Profile {
    basics: Basics;
    projects: Project[];
    experience: Experience[];
    skills: Skill[];
    education: Education[];
    publications: Publication[];
}

export async function getProfile(): Promise<Profile> {
    const [basics, projects, experience, skills, education, publications] = await Promise.all([
        getContents<Basics>('basics'),
        getContents<Project>('projects', 'data/year/iv desc'),
        getContents<Experience>('experience', 'data/from/iv desc'),
        getContents<Skill>('skills', 'data/name/iv asc'),
        getContents<Education>('education', 'data/from/iv desc'),
        getContents<Publication>('publications'),
    ]);

    return { basics: basics[0] ?? { firstName: '', lastName: '', profession: '' }, projects, experience, skills, education, publications };
}

async function getContents<T>(schema: string, orderby?: string) {
    if (!environment.squidexAppName) {
        throw new Error('The name of the app is not configured. Enter it in src/environments/environment.ts.');
    }

    const url = new URL(`${environment.squidexUrl}/api/content/${environment.squidexAppName}/${schema}`);

    if (orderby) {
        url.searchParams.set('$orderby', orderby);
    }

    // Flatten returns "name": "..." instead of "name": { "iv": "..." }.
    const response = await fetch(url, { headers: { 'X-Flatten': '1' } });

    if (!response.ok) {
        throw new Error(
            `Squidex returned the status ${response.status} for the schema ${schema}. Check the name of the app and the client.`,
        );
    }

    const { items }: { items: { id: string; data: object }[] } = await response.json();

    return items.map(x => ({ ...x.data, id: x.id }) as T);
}
