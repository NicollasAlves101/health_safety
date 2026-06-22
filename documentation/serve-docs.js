/**
 * SafeWork — Servidor de Documentação
 * Serve a documentação HTML estática na porta 3001
 * Executar: node documentation/serve-docs.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001;
const DOCS_DIR = path.join(__dirname);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.md':   'text/plain; charset=utf-8',
  '.csv':  'text/csv; charset=utf-8',
  '.png':  'image/png',
  '.webp': 'image/webp',
  '.drawio': 'application/xml',
};

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  let urlPath = req.url === '/' ? '/docs/index.html' : req.url;
  const filePath = path.join(DOCS_DIR, urlPath);

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>404 - Arquivo não encontrado</h1>');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
}).listen(PORT, () => {
  console.log('═══════════════════════════════════════════════');
  console.log('   SafeWork — Servidor de Documentação        ');
  console.log(`   Documentação: http://localhost:${PORT}       `);
  console.log(`   Diagrama Draw.io: abra manualmente em      `);
  console.log(`   https://app.diagrams.net                   `);
  console.log('═══════════════════════════════════════════════');
});
