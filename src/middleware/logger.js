// ============================================================
// Logger Middleware
// Logs request details: method, path, status, response time
// ============================================================

const logger = (req, res, next) => {
  const start = Date.now();

  // Override res.end to capture response status
  const originalEnd = res.end.bind(res);
  res.end = (...args) => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    const user = req.user ? `[user:${req.user.userId}]` : '[guest]';

    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms ${user}`
    );

    return originalEnd(...args);
  };

  next();
};

module.exports = logger;
