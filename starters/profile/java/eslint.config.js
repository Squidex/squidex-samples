import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

export default defineConfig(
    { ignores: ['target/'] },
    js.configs.recommended,
    {
        files: ['src/main/resources/static/**/*.js'],
        languageOptions: { globals: globals.browser },
    },
    prettier,
);
