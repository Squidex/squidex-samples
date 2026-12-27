const EXACT_VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/;

export function bumpVersion(current: string, change: string) {
  if (EXACT_VERSION.test(change)) {
    return change;
  }

  const [numbers = '', prerelease] = current.split('-');
  const [major = 0, minor = 0, patch = 0] = numbers.split('.').map(Number);

  // A prerelease already has the number of the next version.
  if (prerelease && ['major', 'minor', 'patch'].includes(change)) {
    return numbers;
  }

  switch (change) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(`Invalid version '${change}'. Use major, minor, patch or a number like 1.2.3.`);
  }
}
