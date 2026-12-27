<script setup lang="ts">
import { ref } from 'vue';
import Experience from './components/Experience.vue';
import Footer from './components/Footer.vue';
import Header from './components/Header.vue';
import Projects from './components/Projects.vue';
import Publications from './components/Publications.vue';
import { getProfile, type Profile } from './lib/content';

const profile = ref<Profile>();
const error = ref<Error>();

getProfile().then(
    value => {
        profile.value = value;
        document.title = `${value.basics.firstName} ${value.basics.lastName}`;
    },
    reason => (error.value = reason),
);
</script>

<template>
    <p v-if="error" role="alert" class="container-page py-10">{{ error.message }}</p>

    <template v-else-if="profile">
        <Header :basics="profile.basics" />

        <main>
            <Projects :projects="profile.projects" />
            <Experience :basics="profile.basics" :experience="profile.experience" :skills="profile.skills" :education="profile.education" />
            <Publications v-if="profile.publications.length > 0" :publications="profile.publications" />
        </main>

        <Footer :basics="profile.basics" />
    </template>
</template>
