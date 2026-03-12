const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const HOST = 'localhost';

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    const filePath = path.join(__dirname, 'index.html');
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading game');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  } else {
    const ext = path.extname(req.url);
    const mimeTypes = {
      '.css': 'text/css',
      '.js': 'text/javascript',
    };
    const contentType = mimeTypes[ext];
    if (contentType) {
      const filePath = path.join(__dirname, req.url);
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      });
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Snake game running at http://${HOST}:${PORT}`);
  console.log('Press Ctrl+C to stop the server.');
});
