// Custom logging middleware using core modules fs + path (Lectures 5, 16)
const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');
fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, 'access.log');

module.exports = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const line = `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms\n`;
    fs.appendFile(logFile, line, () => {});
    if (process.env.NODE_ENV !== 'production') process.stdout.write(line);
  });
  next();
};
