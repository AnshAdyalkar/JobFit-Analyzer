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

// ==========================================
// 1. CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
    "https://job-fit-analyzer-o8b6.vercel.app",
    "https://job-fit-analyzer-dusky.vercel.app",
    "https://job-fit-analyzer-flame.vercel.app"
];

const corsOptions = {
    origin: function(origin, callback) {

        // Allow requests without an Origin header
        if (!origin) {
            return callback(null, true);
        }

        // Allow configured frontend deployments
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        // Allow localhost on any development port
        try {
            const url = new URL(origin);

            if (
                url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
            ) {
                return callback(null, true);
            }
        } catch (error) {
            return callback(new Error("Invalid request origin"));
        }

        return callback(new Error("CORS blocked: " + origin));
    },

    credentials: true,

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],

    optionsSuccessStatus: 204
};

// CORS must execute before routes and other middleware
app.use(cors(corsOptions));

// ==========================================
// 2. BODY PARSING
// ==========================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 3. HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        message: "Backend is running successfully"
    });
});

// ==========================================
// 4. API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

app.use("/api/resume", authMiddleware, resumeRoutes);

app.use("/api/analysis", authMiddleware, analysisRoutes);

app.use("/api/profile", authMiddleware, profileRoutes);

app.use("/api/admin", adminRoutes);

// ==========================================
// 5. ERROR HANDLER
// ==========================================

app.use(errorHandler);

// ==========================================
// 6. LOCAL DEVELOPMENT SERVER
// ==========================================

if (require.main === module) {

    connectDB()
        .then(() => {

            const PORT = process.env.PORT || 5000;

            app.listen(PORT, () => {
                console.log("MongoDB Connected Successfully");
                console.log("Server running on port " + PORT);
            });

        })
        .catch((error) => {
            console.error("Database connection failed:", error);
            process.exit(1);
        });
}

// ==========================================
// 7. VERCEL EXPORT
// ==========================================

module.exports = app;