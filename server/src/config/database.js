const path = require('path');
const fs = require('fs');
const { Sequelize } = require('sequelize');

/**
 * Object-Oriented Database Connection Manager (Singleton)
 * Uses SQLite file storage via Sequelize ORM.
 */
class DatabaseConnection {
  constructor() {
    if (DatabaseConnection.instance) {
      return DatabaseConnection.instance;
    }

    const storageDir = path.resolve(__dirname, '../../data');
    if (!fs.existsSync(storageDir)) {
      fs.mkdirSync(storageDir, { recursive: true });
    }

    const storagePath = process.env.SQLITE_STORAGE || path.join(storageDir, 'dormmatch.sqlite');

    this.sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: storagePath,
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      define: {
        timestamps: true,
        underscored: false
      }
    });

    DatabaseConnection.instance = this;
  }

  getSequelize() {
    return this.sequelize;
  }

  async authenticate() {
    try {
      await this.sequelize.authenticate();
      console.log(' SQLite database connection established successfully.');
    } catch (error) {
      console.error(' Unable to connect to the SQLite database:', error);
      throw error;
    }
  }

  async close() {
    if (this.sequelize) {
      await this.sequelize.close();
      console.log('🔌 SQLite database connection closed.');
    }
  }
}

const databaseInstance = new DatabaseConnection();

module.exports = {
  DatabaseConnection,
  database: databaseInstance,
  sequelize: databaseInstance.getSequelize()
};
