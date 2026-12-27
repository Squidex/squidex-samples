import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getVersion, SDK_NAMES, SDKS_FOLDER } from './sdks.ts';

describe('getVersion', () => {
  it.each(SDK_NAMES)('should find version of %s', (name) => {
    expect(getVersion(name)).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('should match module path when major version of go is 2 or higher', () => {
    const major = Number(getVersion('go').split('.')[0]);

    // Otherwise the released version cannot be installed.
    const path = `github.com/squidex/sdk-go${major > 1 ? `/v${major}` : ''}`;

    expect(readFileSync(join(SDKS_FOLDER, 'go/go.mod'), 'utf8')).toMatch(new RegExp(`^module ${path}$`, 'm'));
  });
});
