const mongoose = require("mongoose");

let connectionPromise = null;

const connectDB = async() => {
    try {
        // Check MongoDB connection
        if (mongoose.connection.readyState === 1) {
            console.log("MongoDB already connected");
            return mongoose.connection;
        }

        // Reuse an existing connection attempt
        if (connectionPromise) {
            return await connectionPromise;
        }

        // Get MongoDB connection string
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error(
                "MONGODB_URI is missing from environment variables"
            );
        }

        if (!uri.startsWith("mongodb://") &&
            !uri.startsWith("mongodb+srv://")
        ) {
            throw new Error("Invalid MongoDB connection string");
        }

        console.log("Connecting to MongoDB...");

        // Connect to MongoDB Atlas
        connectionPromise = mongoose.connect(uri, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000,
            maxPoolSize: 10,
            minPoolSize: 0,
            bufferCommands: false
        });

        const connection = await connectionPromise;

        console.log(
            `MongoDB Connected Successfully: ${connection.connection.host}`
        );

        return connection.connection;

    } catch (error) {
        console.error(
            "MongoDB Connection Error:",
            error.message
        );

        connectionPromise = null;

        throw error;
    }
};

module.exports = connectDB;