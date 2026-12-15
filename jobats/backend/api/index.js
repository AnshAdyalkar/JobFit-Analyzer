const app = require("../server");
const connectDB = require("../config/db");

let dbPromise = null;

module.exports = async(req, res) => {
    try {
        // Connect to MongoDB once per running function instance
        if (!dbPromise) {
            dbPromise = connectDB().catch((error) => {
                dbPromise = null;
                throw error;
            });
        }

        await dbPromise;

        return app(req, res);

    } catch (error) {
        console.error("Vercel API Error:", error);

        return res.status(500).json({
            success: false,
            message: "Backend or database connection failed"
        });
    }
};


const app = require("../server");
const connectDB = require("../config/db");

module.exports = async(req, res) => {
    try {
        // Connect to MongoDB before processing API requests
        await connectDB();

        // Pass request to Express
        return app(req, res);

    } catch (error) {
        console.error("Vercel Backend Error:", error);

        return res.status(500).json({
            success: false,
            message: "Backend database connection failed"
        });
    }
};