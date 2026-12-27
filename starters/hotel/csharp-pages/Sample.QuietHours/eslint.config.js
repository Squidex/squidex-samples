import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig(
    globalIgnores(['bin/', 'obj/']),
    js.configs.recommended,
    {
        files: ['wwwroot/**/*.js'],
        languageOptions: { globals: globals.browser },
    },
    prettier,
);
