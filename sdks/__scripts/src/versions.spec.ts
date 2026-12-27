import { describe, expect, it } from 'vitest';
import { bumpVersion } from './versions.ts';

describe('bumpVersion', () => {
  it.each([
    ['1.2.3', 'patch', '1.2.4'],
    ['1.2.3', 'minor', '1.3.0'],
    ['1.2.3', 'major', '2.0.0'],
    ['1.2.3', '4.0.0-rc1', '4.0.0-rc1'],
    ['2.0.0-RC1', 'minor', '2.0.0'],
  ])('should change %s to next version when change is %s', (current, change, expected) => {
    expect(bumpVersion(current, change)).toBe(expected);
  });

  it('should throw error when change is invalid', () => {
    expect(() => {
      bumpVersion('1.2.3', 'big');
    }).toThrow('Invalid version');
  });
});
