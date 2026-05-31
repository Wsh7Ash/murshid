import { appendAuditEvent, assertToolAllowed } from '../ai-orchestrator/index.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const seed = JSON.parse(readFileSync(path.join(repoRoot, 'data/samples/seed.json'), 'utf8'));
let state = structuredClone(seed);

export function resetDemoState() {
  state = structuredClone(seed);
}

export function getDemoState() {
  return structuredClone(state);
}

export function listPrimaryItems() {
  return structuredClone(state.policyDocuments);
}

export function runRegulatoryImpactSimulation(input = {}) {
  const households = Number(input.households || 1000);
  const subsidyRate = Number(input.subsidyRate || 0);
  const administrativeCost = Math.round(households * (1 - subsidyRate) * 0.7);
  const equityScore = Number((0.5 + subsidyRate * 0.4).toFixed(2));
  const result = { id: 'sim-' + households + '-' + subsidyRate, optionId: input.optionId || 'demo-option', administrativeCost, equityScore, assumptions: ['synthetic households', 'linear subsidy effect'], reviewStatus: 'human-review-required' };
  appendAuditEvent('run_simulation', { id: result.id });
  return result;
}

export function draftMemo(input = {}) {
  const memo = { id: 'memo-' + (state.generatedMemos.length + 1), topic: input.topic || 'demo policy', requestedBy: input.requestedBy || 'demo analyst', status: 'draft', sources: state.policyDocuments.slice(0, 2).map((item) => item.sourceId) };
  state.generatedMemos.push(memo);
  appendAuditEvent('draft_memo', { id: memo.id });
  return structuredClone(memo);
}

export function reviewMemo(memoId, status, note) {
  const memo = state.generatedMemos.find((item) => item.id === memoId);
  if (!memo) throw new Error('Unknown memo: ' + memoId);
  memo.status = status;
  memo.reviewNote = note;
  appendAuditEvent('review_memo', { memoId, status });
  return structuredClone(memo);
}
