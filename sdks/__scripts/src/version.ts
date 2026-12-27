import { changeVersion, getVersion, parseSdks } from './sdks.ts';

const [name = 'all', change] = process.argv.slice(2);

for (const sdk of parseSdks([name])) {
  const version = getVersion(sdk);

  if (change) {
    console.log(`${sdk}: ${version} -> ${changeVersion(sdk, change)}`);
  } else {
    console.log(`${sdk}: ${version}`);
  }
}
