import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig(
    globalIgnores(['vendor/']),
    js.configs.recommended,
    {
        files: ['public/**/*.js'],
        languageOptions: { globals: globals.browser },
    },
    prettier,
);
