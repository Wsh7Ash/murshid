import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chat, listAuditEvents } from '../ai-orchestrator/index.js';
import * as domain from '../simulator/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const publicRoot = path.join(repoRoot, 'apps/policy-studio');
const port = Number(process.env.PORT || 4101);

function send(res, status, body, headers = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
  res.writeHead(status, { 'content-type': typeof body === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', ...headers });
  res.end(payload);
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function serveStatic(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const cleanPath = url.pathname === '/' ? '/index.html' : url.pathname;
  const target = path.normalize(path.join(publicRoot, cleanPath));
  if (!target.startsWith(publicRoot) || !existsSync(target)) return false;
  const ext = path.extname(target);
  const contentType = ext === '.html' ? 'text/html; charset=utf-8' : ext === '.css' ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8';
  res.writeHead(200, { 'content-type': contentType });
  res.end(readFileSync(target));
  return true;
}

export function createAppServer() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (req.method === 'GET' && serveStatic(req, res)) return;
      if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { status: 'ok', project: 'murshid', demoMode: true });
      if (req.method === 'GET' && url.pathname === '/v1/policyDocuments') return send(res, 200, { items: domain.listPrimaryItems() });
      if (req.method === 'POST' && (url.pathname === '/v1/assistant/query' || url.pathname.match(/^\/v1\/chat\/sessions\/[^/]+\/messages$/))) {
        const body = await readJson(req);
        return send(res, 200, await chat(body.message || body.query || '', body));
      }
      if (req.method === 'POST' && url.pathname === '/v1/chat/sessions') return send(res, 200, { id: 'session-demo', status: 'created' });
      if (req.method === 'GET' && url.pathname === '/v1/audit-events') return send(res, 200, { events: listAuditEvents() });
      if (req.method === 'POST' && url.pathname === '/v1/search') return send(res, 200, { items: domain.listPrimaryItems() });
      if (req.method === 'POST' && url.pathname === '/v1/memos/draft') return send(res, 200, domain.draftMemo(await readJson(req)));
      if (req.method === 'POST' && url.pathname.match(/^\/v1\/memos\/[^/]+\/review$/)) { const body = await readJson(req); return send(res, 200, domain.reviewMemo(url.pathname.split('/')[3], body.status || 'reviewed', body.note || 'demo review')); }
      if (req.method === 'POST' && url.pathname === '/v1/simulations/regulatory-impact') return send(res, 200, domain.runRegulatoryImpactSimulation(await readJson(req)));
      if (req.method === 'GET' && url.pathname === '/v1/horizon-alerts/mock') return send(res, 200, { alerts: [{ id: 'horizon-1', title: 'Synthetic AI procurement update', reviewStatus: 'human-review-required' }] });
      return send(res, 404, { error: 'not_found', path: url.pathname });
    } catch (error) {
      return send(res, 400, { error: error.message });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createAppServer().listen(port, () => {
    console.log('Murshid demo listening on http://localhost:' + port);
  });
}
