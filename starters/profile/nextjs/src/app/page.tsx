import { Experience } from '@/components/Experience';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Projects } from '@/components/Projects';
import { Publications } from '@/components/Publications';
import { getBasics, getEducation, getExperience, getProjects, getPublications, getSkills } from '@/lib/content';

export default async function HomePage() {
    const [basics, projects, experience, skills, education, publications] = await Promise.all([
        getBasics(),
        getProjects(),
        getExperience(),
        getSkills(),
        getEducation(),
        getPublications(),
    ]);

    return (
        <>
            <Header basics={basics} />

            <main>
                <Projects projects={projects} />
                <Experience basics={basics} experience={experience} skills={skills} education={education} />

                {publications.length > 0 && <Publications publications={publications} />}
            </main>

            <Footer basics={basics} />
        </>
    );
}
