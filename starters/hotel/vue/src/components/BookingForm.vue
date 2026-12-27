<script setup lang="ts">
import { computed, ref, type InputHTMLAttributes } from 'vue';
import { requestBooking, type BookingState } from '../lib/booking';
import type { Locale, Messages } from '../lib/i18n';

const { hotelId, roomId, locale } = defineProps<{ hotelId: string; roomId?: string; locale: Locale; messages: Messages['booking'] }>();

const state = ref<BookingState>({ status: 'initial', errors: [], values: {} });
const values = ref<Record<string, string | number>>({ guests: 2 });
const isPending = ref(false);

const fields = computed((): (InputHTMLAttributes & { name: keyof Messages['booking']['errors'] })[] => [
    { name: 'name', autocomplete: 'name', maxlength: 100 },
    { name: 'email', type: 'email', autocomplete: 'email' },
    { name: 'arrival', type: 'date' },
    { name: 'departure', type: 'date' },
    { name: 'guests', type: 'number', min: 1, max: 8 },
]);

async function submit(event: Event) {
    isPending.value = true;

    state.value = await requestBooking({ hotelId, roomId, locale }, state.value, new FormData(event.target as HTMLFormElement));
    isPending.value = false;
}
</script>

<template>
    <p v-if="state.status === 'success'" role="status" class="alert alert-success text-base">{{ messages.success }}</p>

    <form v-else novalidate class="grid gap-5 sm:grid-cols-2" @submit.prevent="submit">
        <label v-for="field in fields" :key="field.name" class="block">
            <span class="mb-1 block">{{ messages[field.name] }}</span>

            <input
                v-bind="field"
                v-model="values[field.name]"
                required
                :aria-invalid="state.errors.includes(field.name)"
                :aria-describedby="state.errors.includes(field.name) ? `${field.name}-error` : undefined"
                :class="{ 'input-error': state.errors.includes(field.name) }"
                class="input input-lg w-full text-base"
            />

            <span v-if="state.errors.includes(field.name)" :id="`${field.name}-error`" class="mt-1 block text-base text-error">
                {{ messages.errors[field.name] }}
            </span>
        </label>

        <label class="block sm:col-span-2">
            <span class="mb-1 block">{{ messages.message }}</span>
            <textarea name="message" rows="4" maxlength="2000" class="textarea textarea-lg w-full text-base" />
        </label>

        <!-- People do not see this field, so only bots fill it. -->
        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

        <p v-if="state.status === 'failed'" role="alert" class="alert alert-error text-base sm:col-span-2">{{ messages.failed }}</p>

        <button type="submit" :disabled="isPending" class="btn btn-primary btn-lg text-base sm:col-span-2 sm:justify-self-start">
            {{ isPending ? messages.sending : messages.send }}
        </button>
    </form>
</template>
