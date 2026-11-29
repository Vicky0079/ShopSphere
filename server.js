// Entry point: connects to MongoDB, then starts the HTTP server (Lectures 7, 27, 6)
const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

(async () => {
  await connectDB();
  const server = app.listen(env.PORT, () =>
    console.log(`🚀 ShopSphere running on http://localhost:${env.PORT} [${env.NODE_ENV}]`)
  );

  // Process object: graceful handling of crashes & shutdown (Lecture 6)
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });
  process.on('SIGINT', () => {
    console.log('\nShutting down gracefully...');
    server.close(() => process.exit(0));
  });
})();
