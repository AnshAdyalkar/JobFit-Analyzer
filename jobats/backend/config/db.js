const mongoose = require("mongoose");

// Reuse connections across Vercel warm invocations
let connectionPromise = null;

const connectDB = async() => {
    // Already connected
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    // Reuse an ongoing connection attempt
    if (connectionPromise) {
        return connectionPromise;
    }

    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI is missing");
    }

    if (!uri.startsWith("mongodb://") &&
        !uri.startsWith("mongodb+srv://")
    ) {
        throw new Error("Invalid MongoDB connection string");
    }

    console.log("Connecting to MongoDB...");

    connectionPromise = mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        maxPoolSize: 10,
        minPoolSize: 0,
        bufferCommands: false
    });

    try {
        await connectionPromise;

        console.log(
            "MongoDB Connected:",
            mongoose.connection.host
        );

        return mongoose.connection;
    } catch (error) {
        connectionPromise = null;

        console.error("MongoDB Connection Error:", error.message);

        throw error;
    }
};

module.exports = connectDB;