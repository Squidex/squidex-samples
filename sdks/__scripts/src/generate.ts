import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { execute, executeNpm } from './process.ts';
import { parseSdks, SDKS_FOLDER } from './sdks.ts';

// The templates depend on the version of the generator.
const GENERATORS = {
  typescript: { version: 'v7.22.0', generator: 'typescript-fetch', output: 'typescript/src/generated' },
  php: { version: 'v7.9.0', generator: 'php', output: 'php' },
  java: { version: 'v7.9.0', generator: 'java', output: 'java' },
  python: { version: 'v7.22.0', generator: 'python', output: 'python' },
};

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { url: { type: 'string', default: 'https://localhost:5001' } },
});

for (const name of parseSdks(positionals)) {
  if (name === 'dotnet') {
    execute('dotnet', ['run', '--', values.url], join(SDKS_FOLDER, '__generator'));
  } else {
    generate(name);
  }

  if (name === 'typescript') {
    // The generated code contains unused imports.
    executeNpm('install', join(SDKS_FOLDER, name));
    executeNpm('run format:source', join(SDKS_FOLDER, name));
  }

  if (name === 'python') {
    improvePythonTypes(join(SDKS_FOLDER, name, 'squidex'));
  }
}

function generate(name: keyof typeof GENERATORS) {
  const { generator, output, version } = GENERATORS[name];

  const args = ['run', '--rm', '-v', `${SDKS_FOLDER}:/local`];

  // Without the user, the generated files belong to root on Linux.
  if (process.getuid && process.getgid) {
    args.push('--user', `${process.getuid()}:${process.getgid()}`);
  }

  args.push(`openapitools/openapi-generator-cli:${version}`, 'generate');
  args.push('-i', '/local/__generator/openapi.json');
  args.push('-g', generator);
  args.push('-c', `/local/${name}/openapi-config.yml`);
  args.push('-o', `/local/${output}`);
  args.push('--template-dir', `/local/${name}/templates`);

  const folder = join(SDKS_FOLDER, output);
  const filesBefore = getGeneratedFiles(folder);

  execute('docker', args, SDKS_FOLDER);

  // The generator does not delete the files of types that have been removed from the API.
  const files = new Set(getGeneratedFiles(folder));

  for (const file of filesBefore.filter((x) => !files.has(x))) {
    console.log(`Remove ${name}/${file}`);
    rmSync(join(folder, file), { force: true });
  }
}

function improvePythonTypes(folder: string) {
  for (const file of readdirSync(folder, { encoding: 'utf8', recursive: true }).filter((x) => /^(api|models)[\\/].*\.py$/.test(x))) {
    const path = join(folder, file);

    const code = readFileSync(path, 'utf8')
      // With a normal alias, type checkers and editors only accept the JSON name in constructors.
      .replace(/\balias=("[^"]+")\)$/gm, 'validation_alias=$1, serialization_alias=$1)')
      // Dynamic values cannot be used without a cast, if they are typed as object or optional.
      .replace(/: Optional\[Any\] = /g, ': Any = ')
      .replace(/-> object:$/gm, '-> Any:')
      .replace(/-> ApiResponse\[object\]:$/gm, '-> ApiResponse[Any]:');

    writeFileSync(path, code);
  }
}

function getGeneratedFiles(folder: string) {
  const file = join(folder, '.openapi-generator/FILES');

  return existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean) : [];
}
