import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

const AUDIT_SCRIPT = resolve(process.cwd(), 'scripts/audit-dist.mjs');

function runAuditWith(relativeFiles) {
  const temporaryRoot = mkdtempSync(join(tmpdir(), 'yanineko-dist-audit-'));
  const distRoot = join(temporaryRoot, 'dist');
  mkdirSync(distRoot);

  try {
    for (const relativeFile of relativeFiles) {
      const path = join(distRoot, ...relativeFile.split('/'));
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, relativeFile === 'index.html' ? '<!doctype html>' : 'fixture');
    }

    return spawnSync(process.execPath, [AUDIT_SCRIPT], {
      cwd: temporaryRoot,
      encoding: 'utf8',
    });
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

describe('distribution audit completeness', () => {
  it('rejects an existing but empty dist directory', () => {
    const result = runAuditWith([]);
    const output = `${result.stdout}${result.stderr}`;

    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(output).toContain('index.html: missing required release file');
  });

  it('rejects an index-only dist that omits generated release assets', () => {
    const result = runAuditWith(['index.html']);
    const output = `${result.stdout}${result.stderr}`;

    expect(result.error).toBeUndefined();
    expect(result.status).not.toBe(0);
    expect(output).toContain(
      'generated/artwork/home-ensemble.webp: missing required release file',
    );
  });
});
