<script setup lang="ts">
import type { Basics } from '../lib/content';
import LegalTerms from './LegalTerms.vue';

defineProps<{ basics: Basics }>();
</script>

<template>
    <footer class="overflow-clip bg-neutral pt-[70px] pb-[25px] text-neutral-content">
        <div class="container-page text-center">
            <div class="absolute top-[50px] left-0 h-[59px] w-[15px] bg-secondary xl:-top-[100px] min-[1360px]:-left-[168px]" />
            <div
                class="absolute right-0 -bottom-[75px] size-[72px] scroll-turn border-16 border-secondary xl:-right-[219px] xl:bottom-[230px]"
            />

            <h2 class="scroll-rise mx-auto mb-10 max-w-[380px] font-display text-[31px]/[45px] uppercase md:mb-12">
                Would you like to discuss your next project?
            </h2>

            <a
                v-if="basics.emailAddress"
                :href="`mailto:${basics.emailAddress}`"
                class="btn relative top-0 h-[71px] gap-[25px] rounded-full px-[25px] pr-[35px] font-title text-base font-medium btn-accent hover:-top-2.5 hover:bg-[#faff7d]"
            >
                <img src="/images/email-icon.png" alt="" width="27" height="21" /> Email Me
            </a>

            <div class="mt-[33px] flex flex-col-reverse items-center justify-between md:flex-row">
                <LegalTerms :text="basics.legalTerms" />

                <a href="https://squidex.io" class="transition-opacity duration-300 hover:opacity-80">
                    <img src="/images/power-by.png" alt="Powered by Squidex" />
                </a>
            </div>
        </div>
    </footer>
</template>
