import type { Basics, Education, Experience as ExperienceItem, Skill } from '../lib/content';
import { Heading } from './Heading';
import { Photo } from './Photo';
import { ShowMore } from './ShowMore';

interface Props {
    basics: Basics;
    experience: ExperienceItem[];
    skills: Skill[];
    education: Education[];
}

const LINK =
    'bg-linear-to-r from-accent to-accent bg-size-[0_2px] bg-right-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 hover:bg-size-[100%_2px]';

export function Experience({ basics, experience, skills, education }: Props) {
    const linkedIn = basics.linkedInLink && (
        <a href={basics.linkedInLink} target='_blank' rel='noreferrer' className='inline-flex items-center gap-[11px]'>
            <img src='/images/social-linkedin.png' alt='' width={32} height={32} />
            <span className={LINK}>View my LinkedIn Profile</span>
        </a>
    );

    const email = basics.emailAddress && (
        <a href={`mailto:${basics.emailAddress}`} className={LINK}>
            Want to test? Let me know!
        </a>
    );

    return (
        <section className='bg-neutral pt-[30px] pb-[84px] text-neutral-content lg:pt-0'>
            <div className='container-page'>
                <div className='absolute -top-[124px] -right-[105px] hidden h-[59px] w-[15px] bg-secondary xl:block' />

                <Heading className='mb-5 pt-[130px]! before:top-[30px]' link={linkedIn}>
                    My Experience
                </Heading>

                <ShowMore count={3}>
                    {experience.map(item => (
                        <Item key={item.id} title={item.position} text={item.company} logo={item.logo} from={item.from} to={item.to} />
                    ))}
                </ShowMore>

                <Heading className='mt-[30px] mb-5' link={email}>
                    My Skills
                </Heading>

                <ul className='mt-[38px] flex flex-wrap justify-center gap-2.5 md:justify-start'>
                    {skills.map(skill => (
                        <li
                            key={skill.id}
                            className='scroll-rise bg-neutral-light px-[17px] py-[15px] font-title text-[17px] transition-colors duration-300 hover:bg-[#19497f] md:px-[22px] md:py-[17px]'
                        >
                            {skill.name} <span className='ml-[5px] text-sm text-neutral-muted'>- {skill.experience}</span>
                        </li>
                    ))}
                </ul>

                <Heading className='mt-[30px] mb-5'>My Education</Heading>

                <ShowMore count={1}>
                    {education.map(item => (
                        <Item key={item.id} title={item.degree} text={item.school} logo={item.logo} from={item.from} to={item.to} />
                    ))}
                </ShowMore>
            </div>
        </section>
    );
}

function Item({ title, text, logo, from, to }: { title: string; text: string; logo?: string[]; from: string; to?: string }) {
    return (
        <div className='flex'>
            <div className='flex w-[100px] shrink-0 items-center justify-center bg-white md:w-[125px]'>
                <Photo ids={logo} alt='' width={80} height={80} mode='Pad' />
            </div>

            <div className='p-[25px]'>
                <h3 className='font-title text-[17px]'>{title}</h3>
                <p className='mt-[5px] font-title text-[15px]'>{text}</p>
                <p className='mt-3 text-neutral-muted'>
                    {formatDate(from)} - {to ? formatDate(to) : 'Now'}
                </p>
            </div>
        </div>
    );
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
