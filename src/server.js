const app = require('./app');
const { connectDatabase } = require('./config/database');
const { config } = require('./config/env');

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start Express server
    app.listen(config.port, () => {
      console.log(`
  ╔══════════════════════════════════════════╗
  ║                                          ║
  ║   🚀 Track Tango API Server             ║
  ║   ❤️✈️ Travel far. Find your partner.    ║
  ║                                          ║
  ║   Port: ${config.port}                          ║
  ║   Env:  ${config.nodeEnv}                   ║
  ║   API:  http://localhost:${config.port}/api      ║
  ║                                          ║
  ╚══════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
