import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function runCli(...args: string[]) {
  return spawnSync(process.execPath, ['--import', 'tsx', 'src/index.ts', ...args], {
    cwd: new URL('../', import.meta.url),
    encoding: 'utf8',
    timeout: 15_000,
  });
}

describe('CLI entry point', () => {
  it.each(['--help', '-h'])('prints usage for %s without running the skeleton', (flag) => {
    const result = runCli(flag);
    expect(result.status).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout).toContain('Usage: architectai');
    expect(result.stdout).toContain('skeleton');
    expect(result.stdout).not.toContain('Serialized Engineering Contract');
  });

  it('rejects unknown commands with usage on stderr', () => {
    const result = runCli('unknown');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Unknown command: unknown');
    expect(result.stderr).toContain('Usage: architectai');
    expect(result.stdout).toBe('');
  });

  it('still runs the same walking skeleton by default', () => {
    const result = runCli();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Walking skeleton completed successfully.');
    expect(result.stdout).toBe(runCli('skeleton').stdout);
  });
});
