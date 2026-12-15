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

// CORS
const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "https://job-fit-analyzer-o8b6.vercel.app",
    "https://job-fit-analyzer-me2h.vercel.app"
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        try {
            const url = new URL(origin);

            if (
                url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)
            ) {
                return callback(null, true);
            }
        } catch (error) {
            return callback(new Error("Invalid origin"));
        }

        return callback(new Error("CORS blocked: " + origin));
    },

    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Job Fit Analyzer API is running"
    });
});

// Health
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        message: "Backend is running successfully"
    });
});

// Connect MongoDB before handling database-dependent API requests
app.use(async(req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        next(error);
    }
});


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", authMiddleware, resumeRoutes);
app.use("/api/analysis", authMiddleware, analysisRoutes);
app.use("/api/profile", authMiddleware, profileRoutes);
app.use("/api/admin", adminRoutes);

// Error handler
app.use(errorHandler);

// Local development
if (require.main === module) {
    connectDB()
        .then(() => {
            const PORT = process.env.PORT || 5000;

            app.listen(PORT, () => {
                console.log("MongoDB connected");
                console.log("Server running on port " + PORT);
            });
        })
        .catch(error => {
            console.error("Database connection failed:", error);
            process.exit(1);
        });
}

module.exports = app;