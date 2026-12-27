import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import vue from 'eslint-plugin-vue';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
    globalIgnores(['dist/']),
    js.configs.recommended,
    tseslint.configs.recommended,
    vue.configs['flat/recommended'],
    {
        files: ['**/*.vue'],
        languageOptions: { globals: globals.browser, parserOptions: { parser: tseslint.parser } },
        // Conflicts with generic names like Header and Footer, which are fine in single file components.
        rules: { 'vue/multi-word-component-names': 'off', 'vue/no-reserved-component-names': 'off', 'vue/require-default-prop': 'off' },
    },
    prettier,
);
