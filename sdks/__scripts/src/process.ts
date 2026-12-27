import { execFileSync, execSync } from 'node:child_process';

const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

export function readOutput(command: string, args: string[]) {
  return execFileSync(command, args, {
    encoding: 'utf8',
    // Fail for missing repositories, instead of waiting for a login.
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    maxBuffer: MAX_OUTPUT_BYTES,
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
}

export function execute(command: string, args: string[], cwd: string) {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

export function executeNpm(command: string, cwd: string) {
  // On Windows, npm is a script that needs a shell.
  execSync(`npm ${command}`, { cwd, stdio: 'inherit' });
}
