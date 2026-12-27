<script setup lang="ts">
import type { PostSummary } from '../lib/content';
import { formatDate, getMessages, type Locale } from '../lib/i18n';

defineProps<{ post: PostSummary; locale: Locale }>();
</script>

<template>
    <p class="text-base text-base-content/70">
        <span class="text-secondary">{{ getMessages(locale).categories[post.category] }}</span>,
        <time :datetime="post.published">{{ formatDate(post.published, locale) }}</time>
    </p>
</template>
