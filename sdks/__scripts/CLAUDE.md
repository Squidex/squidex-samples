# SDK Scripts

Scripts to generate, version, release and mirror the SDKs. Read `../README.md` to see how to use them.

- Node.js runs the TypeScript files directly. The scripts must work without `npm install`, therefore use only Node.js modules. Packages are only for development.
- Use only TypeScript syntax that can be removed, for example no `enum` and no parameter properties.
- `src/sdks.ts` defines the tag, mirror and version file of each SDK.

```bash
npm run lint
```

```bash
npm test
```

## Coding Guidelines

These are the guidelines from Pangostack that apply to scripts.

* Always run linting after code generation to fix formatting issues.
* Always use named constants for magic numbers.
* Do keep the number of tests small.
* Do not add unnecessary types, e.g. `void` for methods or return types that can easily be derived.
* Do not fail silently in case of errors. Try to log something if it makes sense.
* Do not update generated code files manually like package-lock.json. Use the right tools for that, e.g. `npm i`
* Do not use reduce on array, write it manually.
* Do not omit brackets, e.g. `afterAll(() => context.close());`
* Move shared code in tests to `beforeEach` or `beforeAll`
* Only write comments to explain the why, not what the code does.
* Rely on prettier for formatting.
* Use spread operators, destructuring and simplifications for mappings.
* Use strict types for typescript code.
* Use the following syntax for tests: `it('should do y when y')`
* Use vitest for all tests.
* Write documentation in a very easy and practical style, so that it easy to follow. It should be very hands-on.
