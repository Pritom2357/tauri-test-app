// server/index.js
const express = require('express');
const cors = require('cors');
const app = express();
const port = 4000;

// Simple: allow all in dev
app.use(cors());

// Or, strict allowlist:
// app.use(cors({ origin: ['http://localhost:1420', 'tauri://localhost'] }));

// Extra safety: handle OPTIONS/preflight and vary by origin
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/message', (req, res) => {
  res.json({ 
    message: 'Hello from Express sidecar!',
    data: 'This text came from a Node.js server running next to the app.'
   });
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
