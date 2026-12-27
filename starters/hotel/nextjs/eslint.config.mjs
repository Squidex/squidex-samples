import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(
    globalIgnores(['.next/', 'next-env.d.ts', 'src/gql/']),
    nextVitals,
    nextTypescript,
    {
        // The images are resized by Squidex.
        rules: { '@next/next/no-img-element': 'off' },
    },
    prettier,
);
