import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const jsonFiles = ['data/samples/seed.json', 'data/samples/documents.json', 'data/samples/tool-allowlist.json', 'packages/prompts/prompt-registry.json', 'packages/prompts/eval-fixtures.json'];
for (const file of jsonFiles) {
  JSON.parse(readFileSync(path.join(root, file), 'utf8'));
}
const dist = path.join(root, 'dist');
mkdirSync(dist, { recursive: true });
writeFileSync(path.join(dist, 'BUILD_INFO.txt'), 'demo build generated at 2026-05-31T00:00:00.000Z\n');
console.log('build ok');
