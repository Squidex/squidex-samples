import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bumpVersion } from './versions.ts';

interface Sdk {
  tagPrefix: string;
  mirror: string;
  mirrorTagPrefix?: string;
  versionFile: string;
  // The groups are the text before the version, the version and the text after it.
  versionPattern: RegExp;
}

export const SDKS_FOLDER = join(import.meta.dirname, '../..');

export const SDKS = {
  dotnet: {
    tagPrefix: 'dotnet-sdk-v',
    mirror: 'sdk-dotnet',
    versionFile: 'dotnet/Directory.Build.props',
    versionPattern: /(<Version>)([^<]+)(<\/Version>)/,
  },
  typescript: {
    tagPrefix: 'typescript-v',
    mirror: 'sdk-node',
    versionFile: 'typescript/package.json',
    versionPattern: /("version": ")([^"]+)(")/,
  },
  php: {
    tagPrefix: 'php-v',
    mirror: 'sdk-php',
    versionFile: 'php/VERSION',
    versionPattern: /^()(\S+)()/,
  },
  java: {
    tagPrefix: 'java-v',
    mirror: 'sdk-java',
    versionFile: 'java/build.gradle',
    versionPattern: /(coordinates\("io\.squidex", "squidex", ")([^"]+)("\))/,
  },
  python: {
    tagPrefix: 'python-v',
    mirror: 'sdk-python',
    versionFile: 'python/pyproject.toml',
    versionPattern: /^(version = ")([^"]+)(")/m,
  },
  go: {
    tagPrefix: 'go-v',
    mirror: 'sdk-go',
    // Go reads the versions from the tags of the mirror and only accepts this format.
    mirrorTagPrefix: 'v',
    versionFile: 'go/VERSION',
    versionPattern: /^()(\S+)()/,
  },
} satisfies Record<string, Sdk>;

export type SdkName = keyof typeof SDKS;

export const SDK_NAMES = Object.keys(SDKS) as SdkName[];

export function parseSdks(names: string[]) {
  if (names.length === 0 || names.includes('all')) {
    return SDK_NAMES;
  }

  return names.map(parseSdk);
}

export function parseSdk(name: string | undefined) {
  const sdk = SDK_NAMES.find((x) => x === name);
  if (!sdk) {
    throw new Error(`Unknown SDK '${name}'. Use ${SDK_NAMES.join(', ')}.`);
  }

  return sdk;
}

export function getVersion(name: SdkName) {
  const { versionFile, versionPattern } = SDKS[name];

  const version = readFileSync(join(SDKS_FOLDER, versionFile), 'utf8').match(versionPattern)?.[2];
  if (!version) {
    throw new Error(`Cannot find the version of '${name}' in ${versionFile}.`);
  }

  return version;
}

export function getMirrorTag(name: SdkName) {
  const { mirrorTagPrefix = '' }: Sdk = SDKS[name];

  return `${mirrorTagPrefix}${getVersion(name)}`;
}

export function changeVersion(name: SdkName, change: string) {
  const { versionFile, versionPattern } = SDKS[name];

  const file = join(SDKS_FOLDER, versionFile);
  const version = bumpVersion(getVersion(name), change);

  writeFileSync(file, readFileSync(file, 'utf8').replace(versionPattern, `$1${version}$3`));

  return version;
}
