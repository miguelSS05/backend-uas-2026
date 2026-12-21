const http = require('node:http');
const os = require('node:os');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const { url, method } = req;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Powered-By', 'Node.js v20 LTS - UAS');

  // Endpoint 1: Metricas del sistema anfitrion
  if (url === '/api/info' && method === 'GET') {
    const sysInfo = {
      status: 'success',
      timestamp: new Date().toISOString(),
      hostname: os.hostname(),
      platform: os.platform(),
      architecture: os.arch(),
      cpus: os.cpus().length,
      freeMemoryMB: Math.round(os.freemem() / 1024 / 1024),
      totalMemoryMB: Math.round(os.totalmem() / 1024 / 1024),
      uptimeSeconds: Math.round(process.uptime())
    };
    res.writeHead(200);
    return res.end(JSON.stringify(sysInfo, null, 2));
  }

  // Endpoint 2: Diagnostico de salud
  if (url === '/api/health' && method === 'GET') {
    res.writeHead(200);
    return res.end(JSON.stringify({ status: 'ok', serverTime: Date.now() }));
  }

  // Manejo de ruta no encontrada (HTTP 404)
  res.writeHead(404);
  res.end(JSON.stringify({
    status: 'error',
    statusCode: 404,
    message: 'El recurso solicitado no fue encontrado en el servidor'
  }, null, 2));
});

server.listen(PORT, () => {
  console.log(`[OK] Servidor HTTP escuchando en http://localhost:${PORT}`);
});