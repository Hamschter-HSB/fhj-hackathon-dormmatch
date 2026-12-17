require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { initializeSocket } = require('./sockets/socketManager');
const { database } = require('./config/database');
const databaseSeeder = require('./database/DatabaseSeeder');

const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

initializeSocket(io);

async function startServer() {
  try {
    // 1. Authenticate and initialize SQLite Database
    await database.authenticate();

    // 2. Seed initial data (Admins, Landlords, Students, Listings)
    await databaseSeeder.seed();

    // 3. Start HTTP server
    server.listen(PORT, () => {
      console.log(`🚀 DormMatch Backend listening on port ${PORT}`);
      console.log(`📂 SQLite database storage active`);
    });
  } catch (error) {
    console.error('❌ Failed to start DormMatch server:', error);
    process.exit(1);
  }
}

startServer();
