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
        await connectDB();
        return app(req, res);
    } catch (error) {
        console.error("Backend request failed:", error);

        return res.status(500).json({
            success: false,
            message: "Backend initialization failed"
        });
    }
};