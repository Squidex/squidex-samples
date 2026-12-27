import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // The samples are independent projects, so do not search for a lock file in the parent folders.
    turbopack: { root: __dirname },
};

export default nextConfig;
