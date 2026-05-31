import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const required = [
  'README.md', 'LICENSE', 'NOT_FOR_PRODUCTION.md', 'SECURITY.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'CHANGELOG.md',
  'docs/architecture.md', 'docs/api.md', 'docs/data-model.md', 'docs/deployment.md', 'docs/security-privacy.md', 'docs/ai-safety.md', 'docs/evals.md', 'docs/roadmap.md', 'docs/ar/QUICKSTART.md',
  'packages/contracts/openapi.yaml', 'packages/prompts/prompt-registry.json', 'packages/prompts/eval-fixtures.json',
  'services/api/server.js', 'services/ai-orchestrator/index.js', 'services/simulator/index.js',
  'apps/policy-studio/index.html'
];

for (const file of required) {
  if (!existsSync(path.join(root, file))) {
    throw new Error('Missing required file: ' + file);
  }
}

const forbidden = [];
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === '.git' || entry === 'node_modules') continue;
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (/\.(js|json|md|yaml|yml|html|css|example)$/.test(entry)) {
      const text = readFileSync(full, 'utf8').toLowerCase();
      if (/gho_[a-z0-9_]+/i.test(text) || /api[_-]?key\s*=\s*['\"][^'\"]+/.test(text)) {
        throw new Error('Potential secret pattern in ' + full);
      }
      for (const phrase of forbidden) {
        if (text.includes(phrase) && !full.endsWith('NOT_FOR_PRODUCTION.md')) {
          throw new Error('Unsafe real-data phrase outside boundary doc: ' + phrase + ' in ' + full);
        }
      }
    }
  }
}
walk(root);
console.log('lint ok');
