<script setup lang="ts">
import { ref } from 'vue';
import type { Messages } from '../lib/i18n';
import { sendReview, type ReviewState } from '../lib/review';

const { hotelId } = defineProps<{ hotelId: string; messages: Messages['reviews'] }>();

const state = ref<ReviewState>({ status: 'initial', errors: [], values: {} });
const isPending = ref(false);

async function submit(event: Event) {
    isPending.value = true;

    state.value = await sendReview(hotelId, state.value, new FormData(event.target as HTMLFormElement));
    isPending.value = false;
}
</script>

<template>
    <p v-if="state.status === 'success'" role="status" class="alert alert-success text-base">{{ messages.success }}</p>

    <form v-else novalidate class="grid gap-5" @submit.prevent="submit">
        <label class="block">
            <span class="mb-1 block">{{ messages.name }}</span>

            <input
                name="name"
                required
                autocomplete="name"
                maxlength="100"
                :aria-invalid="state.errors.includes('name')"
                :aria-describedby="state.errors.includes('name') ? 'review-name-error' : undefined"
                :class="{ 'input-error': state.errors.includes('name') }"
                class="input input-lg w-full text-base"
            />

            <span v-if="state.errors.includes('name')" id="review-name-error" class="mt-1 block text-base text-error">
                {{ messages.errors.name }}
            </span>
        </label>

        <fieldset>
            <legend class="mb-1">{{ messages.rating }}</legend>

            <div class="rating rating-lg">
                <input type="radio" name="rating" value="" checked aria-hidden="true" class="rating-hidden" />

                <input
                    v-for="value in 5"
                    :key="value"
                    type="radio"
                    name="rating"
                    :value="value"
                    :aria-label="`${value} ${messages.stars}`"
                    class="mask mask-star-2 bg-warning"
                />
            </div>

            <span v-if="state.errors.includes('rating')" class="mt-1 block text-base text-error">{{ messages.errors.rating }}</span>
        </fieldset>

        <label class="block">
            <span class="mb-1 block">{{ messages.text }}</span>

            <textarea
                name="text"
                rows="4"
                required
                maxlength="1000"
                :aria-invalid="state.errors.includes('text')"
                :aria-describedby="state.errors.includes('text') ? 'review-text-error' : undefined"
                :class="{ 'textarea-error': state.errors.includes('text') }"
                class="textarea textarea-lg w-full text-base"
            />

            <span v-if="state.errors.includes('text')" id="review-text-error" class="mt-1 block text-base text-error">
                {{ messages.errors.text }}
            </span>
        </label>

        <!-- People do not see this field, so only bots fill it. -->
        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

        <p v-if="state.status === 'failed'" role="alert" class="alert alert-error text-base">{{ messages.failed }}</p>

        <button type="submit" :disabled="isPending" class="btn btn-primary btn-lg justify-self-start text-base">
            {{ isPending ? messages.sending : messages.send }}
        </button>
    </form>
</template>
