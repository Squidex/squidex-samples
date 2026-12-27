<script setup lang="ts">
import { computed } from 'vue';
import type { Room } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';

const { locale } = defineProps<{ hotelSlug: string; rooms: Room[]; locale: Locale }>();

const messages = computed(() => getMessages(locale).hotels);
</script>

<template>
    <div class="overflow-x-auto">
        <table class="table text-base max-sm:[&_:is(td,th)]:px-2">
            <thead class="text-base">
                <tr>
                    <th class="pl-0">{{ messages.room }}</th>
                    <th class="max-sm:hidden">{{ messages.size }}</th>
                    <th>{{ messages.guests }}</th>
                    <th class="pr-0 text-right">{{ messages.price }}</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="room in rooms" :key="room.id">
                    <th class="pl-0">
                        <RouterLink :to="`/${locale}/hotels/${hotelSlug}/rooms/${room.slug}`" class="link">{{ room.name }}</RouterLink>
                    </th>
                    <td class="max-sm:hidden">{{ room.size && `${room.size} m²` }}</td>
                    <td>{{ room.guests }}</td>
                    <td class="pr-0 text-right tabular-nums">{{ formatPrice(room.price, locale) }}</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
