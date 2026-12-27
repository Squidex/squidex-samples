import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { readOutput } from './process.ts';
import { getMirrorTag, getVersion, parseSdk, SDKS, SDKS_FOLDER } from './sdks.ts';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { 'dry-run': { type: 'boolean' }, readme: { type: 'boolean' }, url: { type: 'string' } },
});

const { folder, mirror, tag, version } = getSource(positionals[0]);
const message = version ? `Release ${version}` : 'Update specification';

const source = join(SDKS_FOLDER, folder);
const target = mkdtempSync(join(tmpdir(), `${mirror}-`));

readOutput('git', ['clone', '--quiet', values.url ?? `https://github.com/Squidex/${mirror}.git`, target]);

if (values.readme) {
  cpSync(join(source, 'README.md'), join(target, 'README.md'));
  publish('Update README');
} else if (tag && git('tag', '--list', tag)) {
  console.log(`${mirror} already has the tag ${tag}.`);
} else {
  replaceContent();
  publish(message, tag);
}

function getSource(name: string | undefined) {
  // The specification has no version, the mirror always has the latest state.
  if (name === 'spec') {
    return { folder: '__spec', mirror: 'sdk-specs' };
  }

  const sdk = parseSdk(name);

  return { folder: sdk, mirror: SDKS[sdk].mirror, tag: getMirrorTag(sdk), version: getVersion(sdk) };
}

function publish(message: string, tag?: string) {
  git('add', '--all', '--force');

  const hasChanges = git('status', '--porcelain') !== '';
  if (!hasChanges && !tag) {
    console.log(`${mirror} is up to date.`);
    return;
  }

  const refs = ['HEAD'];

  git('commit', '--quiet', '--allow-empty', '--message', message);

  if (tag) {
    git('tag', tag);
    refs.push(`refs/tags/${tag}`);
  }

  console.log(git('show', '--shortstat', '--format=%s'));

  if (values['dry-run']) {
    console.log(`Nothing was pushed. See ${target}.`);
  } else {
    git('push', '--quiet', '--atomic', 'origin', ...refs);
  }
}

function replaceContent() {
  for (const entry of readdirSync(target)) {
    if (entry !== '.git') {
      rmSync(join(target, entry), { recursive: true });
    }
  }

  // Only files from Git, because the folder can also contain build results.
  const files = readOutput('git', ['-C', source, 'ls-files', '-z']);

  for (const file of files.split('\0').filter(Boolean)) {
    cpSync(join(source, file), join(target, file));
  }
}

function git(...args: string[]) {
  return readOutput('git', ['-C', target, ...args]);
}
