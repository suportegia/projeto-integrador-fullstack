const http = require('node:http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Olá, Mundo!');
});

if (require.main === module) {
  const PORT = Number(process.env.PORT || 3000);
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Servidor rodando em http://localhost:${PORT}/`);
  });
}

module.exports = server;
