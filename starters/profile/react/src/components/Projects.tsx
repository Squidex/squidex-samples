import type { Project } from '../lib/content';
import { Heading } from './Heading';
import { Photo } from './Photo';
import { Slider } from './Slider';

export function Projects({ projects }: { projects: Project[] }) {
    return (
        <section className='bg-linear-to-t from-neutral from-[70px] to-base-100 to-[70px] pt-16'>
            <div className='container-page'>
                <Heading className='text-base-content md:mb-[25px]'>Projects I have built</Heading>

                <Slider>
                    {projects.map(project => (
                        <a
                            key={project.id}
                            href={project.link || undefined}
                            target='_blank'
                            rel='noreferrer'
                            className='group relative top-0 block h-full bg-base-200 transition-all duration-300 hover:-top-2.5 hover:bg-base-100 hover:shadow-[0_0_30px_rgb(0_0_0/0.13)]'
                        >
                            <Photo ids={project.image} alt='' width={305} height={236} className='h-auto w-full' />

                            {project.label && (
                                <span className='absolute top-3.5 right-3.5 rounded-full bg-[#041324]/65 px-[15px] py-1.5 font-title text-[13px] text-white'>
                                    {project.label}
                                </span>
                            )}

                            <div className='px-[25px] pt-[25px] pb-[50px]'>
                                <h3 className='mb-[13px] font-title text-[17px] text-base-content'>{project.name}</h3>
                                <p>{project.description}</p>
                            </div>

                            <span className='arrow-on-hover' />
                        </a>
                    ))}
                </Slider>
            </div>
        </section>
    );
}
