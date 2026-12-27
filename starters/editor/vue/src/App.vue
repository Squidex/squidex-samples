<script setup lang="ts">
import { useSquidexField } from './useSquidexField';

const { changeValue, isDisabled, touch, value } = useSquidexField();
</script>

<template>
    <div class="editor">
        <input
            aria-label="Value"
            :disabled="isDisabled"
            :value="value"
            @blur="touch"
            @input="changeValue(($event.target as HTMLInputElement).value)"
        />

        <p>{{ value.length }} characters</p>
    </div>
</template>

<style scoped>
.editor {
    padding: 2px;
}

input {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 4px;
    box-sizing: border-box;
    color: inherit;
    font: inherit;
    padding: 0.5rem 0.75rem;
    width: 100%;
}

input:focus {
    border-color: var(--accent);
    outline: 1px solid var(--accent);
}

input:disabled {
    opacity: 0.6;
}

p {
    color: var(--muted);
    margin: 0.25rem 0 0;
}
</style>
