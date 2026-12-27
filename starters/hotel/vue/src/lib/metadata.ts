import { ref } from 'vue';

// Comes from the settings in Squidex. See App.vue.
export const websiteName = ref('');

export function setMetadata(title: string, description = '') {
    document.title = `${title} – ${websiteName.value}`;
    document.querySelector('meta[name=description]')?.setAttribute('content', description);
}
