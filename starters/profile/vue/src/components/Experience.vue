<script setup lang="ts">
import type { Basics, Education, Experience, Skill } from '../lib/content';
import Heading from './Heading.vue';
import Timeline from './Timeline.vue';

defineProps<{ basics: Basics; experience: Experience[]; skills: Skill[]; education: Education[] }>();
</script>

<template>
    <section class="bg-neutral pt-[30px] pb-[84px] text-neutral-content lg:pt-0">
        <div class="container-page">
            <div class="absolute -top-[124px] -right-[105px] hidden h-[59px] w-[15px] bg-secondary xl:block" />

            <Heading class="mb-5 pt-[130px]! before:top-[30px]">
                My Experience

                <template v-if="basics.linkedInLink" #link>
                    <a :href="basics.linkedInLink" target="_blank" rel="noreferrer" class="inline-flex items-center gap-[11px]">
                        <img src="/images/social-linkedin.png" alt="" width="32" height="32" />
                        <span
                            class="bg-linear-to-r from-accent to-accent bg-size-[0_2px] bg-right-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 hover:bg-size-[100%_2px]"
                            >View my LinkedIn Profile</span
                        >
                    </a>
                </template>
            </Heading>

            <Timeline :items="experience.map(x => ({ ...x, title: x.position, text: x.company }))" :count="3" />

            <Heading class="mt-[30px] mb-5">
                My Skills

                <template v-if="basics.emailAddress" #link>
                    <a
                        :href="`mailto:${basics.emailAddress}`"
                        class="bg-linear-to-r from-accent to-accent bg-size-[0_2px] bg-right-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 hover:bg-size-[100%_2px]"
                        >Want to test? Let me know!</a
                    >
                </template>
            </Heading>

            <ul class="mt-[38px] flex flex-wrap justify-center gap-2.5 md:justify-start">
                <li
                    v-for="skill in skills"
                    :key="skill.id"
                    class="scroll-rise bg-neutral-light px-[17px] py-[15px] font-title text-[17px] transition-colors duration-300 hover:bg-[#19497f] md:px-[22px] md:py-[17px]"
                >
                    {{ skill.name }} <span class="ml-[5px] text-sm text-neutral-muted">- {{ skill.experience }}</span>
                </li>
            </ul>

            <Heading class="mt-[30px] mb-5">My Education</Heading>

            <Timeline :items="education.map(x => ({ ...x, title: x.degree, text: x.school }))" :count="1" />
        </div>
    </section>
</template>
