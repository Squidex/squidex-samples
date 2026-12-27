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
  go: { version: 'v7.22.0', generator: 'go', output: 'go' },
};

const GO_IMAGE = 'golang:1.25';
const GO_IMPORTS_VERSION = 'v0.38.0';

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

  if (name === 'php') {
    improvePhpParameters(join(SDKS_FOLDER, name));
  }

  if (name === 'python') {
    improvePythonTypes(join(SDKS_FOLDER, name, 'squidex'));
  }

  if (name === 'go') {
    improveGoTypes(join(SDKS_FOLDER, name));
    formatGo();
  }
}

function generate(name: keyof typeof GENERATORS) {
  const { generator, output, version } = GENERATORS[name];

  const args = ['generate'];
  args.push('-i', '/local/__generator/openapi.json');
  args.push('-g', generator);
  args.push('-c', `/local/${name}/openapi-config.yml`);
  args.push('-o', `/local/${output}`);
  args.push('--template-dir', `/local/${name}/templates`);

  const folder = join(SDKS_FOLDER, output);
  const filesBefore = getGeneratedFiles(folder);

  executeDocker(`openapitools/openapi-generator-cli:${version}`, args);

  // The generator does not delete the files of types that have been removed from the API.
  const files = new Set(getGeneratedFiles(folder));

  for (const file of filesBefore.filter((x) => !files.has(x))) {
    console.log(`Remove ${name}/${file}`);
    rmSync(join(folder, file), { force: true });
  }
}

// The generator adds optional bodies at the end, but new parameters must not change the position of existing parameters.
function improvePhpParameters(folder: string) {
  const path = join(folder, 'lib/Api/ContentsApi.php');

  const code = readFileSync(path, 'utf8')
    .replaceAll('$languages = null, $body = null', '$body = null, $languages = null')
    .replaceAll('$languages, $body', '$body, $languages');

  writeFileSync(path, code);
}

function improvePythonTypes(folder: string) {
  for (const file of readdirSync(folder, { encoding: 'utf8', recursive: true }).filter((x) => /^(api|models)[\\/].*\.py$/.test(x))) {
    const path = join(folder, file);

    const code = readFileSync(path, 'utf8')
      // Same as for PHP.
      .replace(/^( +languages: .*= None,\n)( +body: .*= None,\n)/gm, '$2$1')
      // With a normal alias, type checkers and editors only accept the JSON name in constructors.
      .replace(/\balias=("[^"]+")\)$/gm, 'validation_alias=$1, serialization_alias=$1)')
      // Dynamic values cannot be used without a cast, if they are typed as object or optional.
      .replace(/: Optional\[Any\] = /g, ': Any = ')
      .replace(/-> object:$/gm, '-> Any:')
      .replace(/-> ApiResponse\[object\]:$/gm, '-> ApiResponse[Any]:');

    writeFileSync(path, code);
  }
}

function improveGoTypes(folder: string) {
  for (const file of readdirSync(folder).filter((x) => /^model_.*\.go$/.test(x))) {
    const path = join(folder, file);

    let code = readFileSync(path, 'utf8')
      // The generator ignores that these values can be null.
      .replace(/\bDefaultValues map\[string\](bool|float64|time\.Time)/, 'DefaultValues map[string]*$1');

    if (file === 'model_content_dto.go') {
      // The type of the data depends on the schema, therefore it is decoded later.
      code = code.replace(/\bData interface\{\}/, 'Data json.RawMessage');
    }

    writeFileSync(path, code);
  }
}

function formatGo() {
  const command = `cd /local/go && gofmt -w -r 'interface{} -> any' *.go && go run golang.org/x/tools/cmd/goimports@${GO_IMPORTS_VERSION} -w .`;

  // This also adds the missing imports.
  executeDocker(GO_IMAGE, ['sh', '-c', command]);
}

function executeDocker(image: string, args: string[]) {
  // The home folder is needed for the cache of Go.
  const options = ['--rm', '-v', `${SDKS_FOLDER}:/local`, '-e', 'HOME=/tmp'];

  // Without the user, the generated files belong to root on Linux.
  if (process.getuid && process.getgid) {
    options.push('--user', `${process.getuid()}:${process.getgid()}`);
  }

  execute('docker', ['run', ...options, image, ...args], SDKS_FOLDER);
}

function getGeneratedFiles(folder: string) {
  const file = join(folder, '.openapi-generator/FILES');

  return existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean) : [];
}
