import { useEffect, useState } from 'react';
import { Experience } from './components/Experience';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Projects } from './components/Projects';
import { Publications } from './components/Publications';
import { getProfile, type Profile } from './lib/content';

export function App() {
    const [profile, setProfile] = useState<Profile>();
    const [error, setError] = useState<Error>();

    useEffect(() => {
        getProfile().then(setProfile, setError);
    }, []);

    if (error) {
        return (
            <p role='alert' className='container-page py-10'>
                {error.message}
            </p>
        );
    }

    if (!profile) {
        return null;
    }

    const { basics, projects, experience, skills, education, publications } = profile;

    return (
        <>
            <title>{`${basics.firstName} ${basics.lastName}`}</title>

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
