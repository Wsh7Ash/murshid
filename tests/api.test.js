import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../services/api/server.js';

test('health endpoint returns demo metadata', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const response = await fetch('http://127.0.0.1:' + port + '/health');
  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.project, 'murshid');
  await new Promise((resolve) => server.close(resolve));
});

test('primary collection endpoint returns seeded items', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const response = await fetch('http://127.0.0.1:' + port + '/v1/policyDocuments');
  const body = await response.json();
  assert.ok(body.items.length >= 3);
  await new Promise((resolve) => server.close(resolve));
});
