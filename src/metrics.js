const client = require('prom-client');

// Tạo registry riêng để quản lý các số đo
const register = new client.Registry();

// Thu thập các số đo mặc định của Node.js (RAM, CPU, Event Loop lag...)
client.collectDefaultMetrics({ register });

// Tạo Histogram đo thời gian xử lý HTTP request (tính bằng giây)
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register],
});

// Middleware ghi nhận thời gian xử lý cho từng request
function metricsMiddleware(req, res, next) {
  // Bỏ qua chính endpoint /metrics để tránh làm nhiễu số liệu
  if (req.path === '/metrics') return next();

  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    const route = req.route ? req.route.path : req.path;
    end({
      method: req.method,
      route,
      status_code: res.statusCode,
    });
  });

  next();
}

module.exports = { register, metricsMiddleware };