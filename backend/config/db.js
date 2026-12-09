const mongoose = require("mongoose");

class DatabaseConnection {
  constructor() {
    if (DatabaseConnection.instance) {
      return DatabaseConnection.instance;
    }
    this.isConnected = false;
    DatabaseConnection.instance = this;
  }

  async connect() {
    if (this.isConnected) {
      return mongoose.connection;
    }

    const uri = process.env.MONGODB_URI;
    const dbName = process.env.DB_NAME || "internhub";

    if (!uri) {
      throw new Error("MONGODB_URI is missing in .env");
    }

    await mongoose.connect(uri, { dbName });
    this.isConnected = true;
    console.log(`[Singleton DB] Connected to MongoDB Atlas database: ${dbName}`);
    return mongoose.connection;
  }
}

module.exports = new DatabaseConnection();