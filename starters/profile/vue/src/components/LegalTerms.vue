<script setup lang="ts">
import { useTemplateRef } from 'vue';

defineProps<{ text?: string }>();

const dialog = useTemplateRef('dialog');
</script>

<template>
    <button type="button" class="cursor-pointer leading-[46px] text-[#79b3f5] hover:underline" @click="dialog!.showModal()">
        Legal Terms
    </button>

    <dialog ref="dialog" class="modal">
        <div class="modal-box max-w-[500px] p-[30px] text-center text-muted md:p-[50px]">
            <form method="dialog">
                <button class="btn absolute top-2.5 right-2.5 btn-square btn-ghost btn-sm" aria-label="Close">✕</button>
            </form>

            <h3 class="pb-[22px] font-title text-[17px] text-primary">Legal Terms</h3>
            <p class="whitespace-pre-line">{{ text }}</p>
        </div>

        <form method="dialog" class="modal-backdrop">
            <button>Close</button>
        </form>
    </dialog>
</template>
