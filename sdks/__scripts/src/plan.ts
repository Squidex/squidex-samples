import { appendFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { readOutput } from './process.ts';
import { getMirrorTag, getVersion, parseSdks, SDK_NAMES, type SdkName, SDKS } from './sdks.ts';

const { positionals, values } = parseArgs({ allowPositionals: true, options: { tag: { type: 'string' } } });

const releases = values.tag ? [planTag(values.tag)] : planNewVersions(parseSdks(positionals));

console.log(JSON.stringify(releases, null, 2));

if (process.env.GITHUB_OUTPUT) {
  const names = releases.map(({ name }) => name);

  appendFileSync(process.env.GITHUB_OUTPUT, `releases=${JSON.stringify(releases)}\nnames=${JSON.stringify(names)}\n`);
}

function planTag(tag: string) {
  const name = SDK_NAMES.find((x) => tag.startsWith(SDKS[x].tagPrefix));
  if (!name) {
    throw new Error(`The tag '${tag}' does not belong to an SDK.`);
  }

  const release = createRelease(name);
  if (release.tag !== tag) {
    throw new Error(`The tag '${tag}' does not match the version ${release.version} in ${SDKS[name].versionFile}.`);
  }

  return release;
}

function planNewVersions(names: SdkName[]) {
  const tags = getTags('origin');

  return names.map(createRelease).filter(({ mirror, name, tag, version }) => {
    // Versions from the time before the SDKs were moved exist only in the mirrors.
    const isReleased =
      tags.has(tag.toLowerCase()) || getTags(`https://github.com/Squidex/${mirror}.git`).has(getMirrorTag(name).toLowerCase());
    if (isReleased) {
      console.error(`${name} ${version} has already been released.`);
    }

    return !isReleased;
  });
}

function createRelease(name: SdkName) {
  const { mirror, tagPrefix } = SDKS[name];
  const version = getVersion(name);

  return { name, version, tag: `${tagPrefix}${version}`, mirror };
}

function getTags(remote: string) {
  const output = readOutput('git', ['ls-remote', '--tags', '--refs', remote]);

  return new Set(output.split('\n').map((line) => line.replace(/^.*refs\/tags\//, '').toLowerCase()));
}
