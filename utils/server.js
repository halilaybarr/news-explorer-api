const mongoose = require('mongoose');
const { PORT, MONGODB_URI, validateEnv } = require('./config');

const startServer = async (app) => {
  validateEnv();

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Closing HTTP server and MongoDB connection...`);
    server.close(async () => {
      try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
        process.exit(0);
      } catch (err) {
        console.error('Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
};

module.exports = { startServer };
