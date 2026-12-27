import type { CodegenConfig } from '@graphql-codegen/cli';
import { SquidexClient } from '@squidex/squidex';

process.loadEnvFile('.env.local');

const { SQUIDEX_APP_NAME = '', SQUIDEX_CLIENT_ID = '', SQUIDEX_CLIENT_SECRET = '', SQUIDEX_URL = 'https://cloud.squidex.io' } = process.env;

const client = new SquidexClient({
    url: SQUIDEX_URL,
    appName: SQUIDEX_APP_NAME,
    clientId: SQUIDEX_CLIENT_ID,
    clientSecret: SQUIDEX_CLIENT_SECRET,
});

const config: CodegenConfig = {
    schema: {
        [`${SQUIDEX_URL}/api/content/${SQUIDEX_APP_NAME}/graphql`]: {
            headers: { Authorization: `Bearer ${await client.getToken()}` },
        },
    },
    documents: ['src/lib/graphql.ts'],
    generates: {
        'src/gql/': {
            preset: 'client',
            presetConfig: { fragmentMasking: false },
            config: { documentMode: 'string', useTypeImports: true, scalars: { Instant: 'string', JsonScalar: 'unknown' } },
        },
    },
};

export default config;
