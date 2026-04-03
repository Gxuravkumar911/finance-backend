require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const { initialize } = require('./config/database');

initialize();

const app = express();

app.use(express.json());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/records', require('./routes/records'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zorvyn Finance Backend</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 600px; margin: 60px auto; padding: 0 20px; color: #333; }
    h1 { margin-bottom: 4px; }
    .sub { color: #666; margin-bottom: 30px; }
    a { color: #2563eb; }
    .section { margin-bottom: 24px; }
    .section h3 { color: #555; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
    code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
    ul { list-style: none; padding: 0; }
    li { padding: 4px 0; font-size: 14px; font-family: monospace; }
    .info { font-size: 14px; line-height: 1.8; }
  </style>
</head>
<body>
  <h1>Zorvyn Finance Backend</h1>
  <p class="sub">Finance data processing & access control API — assignment by Gaurav Kumar</p>

  <div class="section info">
    <strong>Gaurav Kumar</strong><br>
    <a href="mailto:xdd.gxurav911@gmail.com">xdd.gxurav911@gmail.com</a> · 7703980230<br>
    <a href="https://github.com/Gxuravkumar911">github.com/Gxuravkumar911</a>
  </div>

  <div class="section">
    <h3>Endpoints</h3>
    <ul>
      <li>POST /api/auth/register</li>
      <li>POST /api/auth/login</li>
      <li>GET  /api/users/me</li>
      <li>GET  /api/records</li>
      <li>POST /api/records</li>
      <li>GET  /api/dashboard/summary</li>
      <li>GET  /api/dashboard/categories</li>
      <li>GET  /api/dashboard/trends/monthly</li>
      <li>GET  /api/health</li>
    </ul>
    <p style="font-size:13px;color:#888;">See README for full list + query params</p>
  </div>

  <div class="section">
    <h3>Stack</h3>
    <p><code>Node.js</code> <code>Express</code> <code>SQLite</code> <code>JWT</code></p>
  </div>
</body>
</html>`);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
