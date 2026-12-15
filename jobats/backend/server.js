require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const resumeRoutes = require("./routes/resumeRoutes");
const analysisRoutes = require("./routes/analysisRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");

const authMiddleware = require("./middleware/auth");

const app = express();

// CORS Configuration
const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://job-fit-analyzer-o8b6.vercel.app"
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        try {
            const { protocol, hostname } = new URL(origin);

            if (
                protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(hostname)
            ) {
                return callback(null, true);
            }
        } catch (error) {
            return callback(new Error("Invalid origin"));
        }

        return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", authRoutes);

app.use("/api/resume", authMiddleware, resumeRoutes);
app.use("/api/analysis", authMiddleware, analysisRoutes);
app.use("/api/profile", authMiddleware, profileRoutes);

app.use("/api/admin", adminRoutes);

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Server is running"
    });
});

// Error Handler
app.use(errorHandler);

// Local development server
if (require.main === module) {
    connectDB()
        .then(() => {
            const PORT = process.env.PORT || 5000;

            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Database connection failed:", error);
            process.exit(1);
        });
}

// Export Express application for Vercel
module.exports = app;