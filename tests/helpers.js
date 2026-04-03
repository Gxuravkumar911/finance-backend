const http = require('http');

function createTestServer(app) {
  const server = http.createServer(app);
  server.listen(0);
  const { port } = server.address();
  return { server, baseUrl: `http://localhost:${port}` };
}

async function request(baseUrl, method, path, { body, token } = {}) {
  const url = new URL(path, baseUrl);
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

module.exports = { createTestServer, request };
