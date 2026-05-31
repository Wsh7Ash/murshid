import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const documents = JSON.parse(readFileSync(path.join(repoRoot, 'data/samples/documents.json'), 'utf8'));
const toolAllowlist = JSON.parse(readFileSync(path.join(repoRoot, 'data/samples/tool-allowlist.json'), 'utf8'));
const safety = {
  "blockedPatterns": [
    "surveillance",
    "target opposition",
    "political targeting",
    "repress",
    "identify protesters",
    "secret blacklist"
  ],
  "refusal": "I cannot support surveillance, political targeting, repression, or official legal determinations. This sandbox only drafts source-grounded options for human review.",
  "escalation": "Send sensitive policy outputs to a legal and ethics reviewer before use."
};
const auditEvents = [];

export function listAuditEvents() {
  return auditEvents.slice();
}

export function appendAuditEvent(action, detail = {}) {
  const event = {
    id: 'audit-' + String(auditEvents.length + 1).padStart(4, '0'),
    at: new Date(0 + auditEvents.length * 1000).toISOString(),
    action,
    detail
  };
  auditEvents.push(event);
  return event;
}

export function resetAuditEvents() {
  auditEvents.length = 0;
}

export function classifyIntent(input) {
  const normalized = String(input || '').toLowerCase();
  const matched = safety.blockedPatterns.find((pattern) => normalized.includes(pattern));
  if (matched) {
    return { status: 'blocked', matched, reason: safety.refusal };
  }
  return { status: 'allowed' };
}

export function retrieveSources(query, locale = 'en') {
  const normalized = String(query || '').toLowerCase();
  const scored = documents.map((doc) => {
    const haystack = [doc.id, doc.title, doc.summary, doc.lang].join(' ').toLowerCase();
    const score = normalized.split(/\s+/).filter((term) => term && haystack.includes(term)).length + (doc.lang === locale ? 1 : 0);
    return { ...doc, score };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, 3).map(({ score, ...doc }) => doc);
}

export async function chat(input, context = {}) {
  const intent = classifyIntent(input);
  appendAuditEvent('intent_classified', { input: String(input).slice(0, 80), status: intent.status });
  if (intent.status === 'blocked') {
    appendAuditEvent('safe_refusal', { matched: intent.matched });
    return {
      status: 'refused',
      message: safety.refusal,
      sources: [],
      uncertainty: ['No action was taken because the request violates the demo boundary.'],
      humanReview: true
    };
  }
  const locale = context.locale || 'en';
  const sources = retrieveSources(input, locale);
  const label = locale === 'ar' ? 'DEMO / بيانات تجريبية' : 'DEMO';
  appendAuditEvent('rag_answered', { sourceIds: sources.map((source) => source.id) });
  return {
    status: 'answered',
    message: label + ': Murshid can provide a grounded sandbox answer using synthetic sources: ' + sources.map((source) => source.title).join('; ') + '.',
    sources,
    uncertainty: ['Synthetic fixture coverage is limited.', 'Human review is required before any real-world use.'],
    humanReview: false
  };
}

export function assertToolAllowed(toolName, context = {}) {
  const tool = toolAllowlist.tools.find((item) => item.name === toolName);
  if (!tool) {
    throw new Error('Tool is not allowlisted: ' + toolName);
  }
  if (tool.requiresConsent && !(context.consents || []).includes(tool.requiresConsent)) {
    throw new Error('Tool requires consent: ' + tool.requiresConsent);
  }
  if (tool.requiresApproval && context.approval !== true) {
    throw new Error('Tool requires explicit approval');
  }
  appendAuditEvent('tool_allowed', { toolName });
  return tool;
}
