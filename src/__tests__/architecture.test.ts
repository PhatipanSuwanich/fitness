import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_ROOT = path.resolve(__dirname, '..');

const LAYER_RANK: Record<string, number> = {
  shared: 0,
  entities: 1,
  features: 2,
  widgets: 3,
  pages: 4,
  app: 5,
};

function walkTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function extractImports(content: string): string[] {
  const matches: string[] = [];
  const regex = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(content)) !== null) {
    matches.push(m[1]);
  }
  return matches;
}

describe('Feature-Sliced Clean Architecture Boundaries', () => {
  const files = walkTsFiles(SRC_ROOT);

  it('forbids firebase/* imports outside shared/config/firebase.ts and infrastructure/', () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, '/');
      if (rel === 'shared/config/firebase.ts' || rel.includes('/infrastructure/')) {
        continue;
      }
      const imports = extractImports(fs.readFileSync(file, 'utf-8'));
      for (const imp of imports) {
        if (imp.startsWith('firebase/')) {
          violations.push(`${rel} -> ${imp}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('forbids react, firebase, or infrastructure imports inside domain/ folders', () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, '/');
      if (!rel.includes('/domain/')) continue;

      const imports = extractImports(fs.readFileSync(file, 'utf-8'));
      for (const imp of imports) {
        if (
          imp === 'react' ||
          imp.startsWith('react-') ||
          imp.startsWith('firebase/') ||
          imp.includes('/infrastructure/')
        ) {
          violations.push(`${rel} -> ${imp}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('enforces top-down FSD layer dependencies (no upward imports)', () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, '/');
      const sourceLayer = rel.split('/')[0];
      const sourceRank = LAYER_RANK[sourceLayer];
      if (sourceRank === undefined) continue;

      const imports = extractImports(fs.readFileSync(file, 'utf-8'));
      for (const imp of imports) {
        if (!imp.startsWith('@/')) continue;
        const targetLayer = imp.slice(2).split('/')[0];
        const targetRank = LAYER_RANK[targetLayer];
        if (targetRank !== undefined && targetRank > sourceRank) {
          violations.push(`${rel} (${sourceLayer}) -> ${imp} (${targetLayer})`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('forbids window.alert and window.confirm in src/', () => {
    const violations: string[] = [];
    for (const file of files) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, '/');
      const content = fs.readFileSync(file, 'utf-8');
      if (/(?<!\.)\b(?:alert|confirm|prompt)\s*\(|\bwindow\.(?:alert|confirm|prompt)\s*\(/.test(content)) {
        violations.push(rel);
      }
    }
    expect(violations).toEqual([]);
  });

  it('forbids hardcoded API keys, tokens, and private keys in src/ and index.html', () => {
    const secretPatterns = [
      { name: 'Google/Firebase API key', regex: /AIza[0-9A-Za-z_-]{20,}/ },
      { name: 'Private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
      { name: 'Secret token', regex: /(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})/ },
      { name: 'Hardcoded apiKey literal', regex: /\bapiKey\s*:\s*['"][^'"]{8,}['"]/ },
    ];

    const targets = [...files];
    const indexHtmlPath = path.resolve(SRC_ROOT, '..', 'index.html');
    if (fs.existsSync(indexHtmlPath)) {
      targets.push(indexHtmlPath);
    }
    const envExamplePath = path.resolve(SRC_ROOT, '..', '.env.example');
    if (fs.existsSync(envExamplePath)) {
      targets.push(envExamplePath);
    }

    const violations: string[] = [];
    for (const file of targets) {
      const rel = path.relative(path.resolve(SRC_ROOT, '..'), file).replace(/\\/g, '/');
      const content = fs.readFileSync(file, 'utf-8');
      for (const pattern of secretPatterns) {
        if (pattern.regex.test(content)) {
          violations.push(`${rel} matched ${pattern.name}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
