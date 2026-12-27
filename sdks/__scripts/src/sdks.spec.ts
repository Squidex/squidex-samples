import { describe, expect, it } from 'vitest';
import { getVersion, SDK_NAMES } from './sdks.ts';

describe('getVersion', () => {
  it.each(SDK_NAMES)('should find version of %s', (name) => {
    expect(getVersion(name)).toMatch(/^\d+\.\d+\.\d+/);
  });
});
