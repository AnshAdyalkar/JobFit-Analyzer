import axios from "axios";

// ==========================================
// 1. API CONFIGURATION
// ==========================================

// Create React App environment variable
const configuredURL = process.env.REACT_APP_API_URL;

const isProduction = process.env.NODE_ENV === "production";

// Prevent incorrect production configuration
if (isProduction && !configuredURL) {
    throw new Error(
        "REACT_APP_API_URL is missing in Vercel environment variables."
    );
}

const BASE_URL = (
    configuredURL || "http://localhost:5000"
).replace(/\/+$/, "");

// Prevent localhost from being used in production
if (
    isProduction &&
    /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?/i.test(BASE_URL)
) {
    throw new Error(
        "Localhost API URL detected in production. Check Vercel environment variables."
    );
}

// Automatically handle /api to avoid duplicate paths
const API_URL = BASE_URL.endsWith("/api") ?
    BASE_URL :
    `${BASE_URL}/api`;

console.log("Environment:", isProduction ? "Production" : "Development");
console.log("API Base URL:", API_URL);

// Create Axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
    timeout: 30000,
});

// ==========================================
// 2. REQUEST INTERCEPTOR
// ==========================================

api.interceptors.request.use(
    (config) => {
        const token =
            localStorage.getItem("token") ||
            sessionStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// ==========================================
// 3. RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(
    function(response) {
        return response;
    },
    function(error) {
        var status = null;
        var errorData = "Unknown API error";

        if (error && error.response) {
            status = error.response.status;
            errorData = error.response.data;
        } else if (error && error.message) {
            errorData = error.message;
        }

        console.error("API Error:", errorData);

        if (status === 401) {
            localStorage.removeItem("token");
            sessionStorage.removeItem("token");
        }

        return Promise.reject(error);
    }
);

// ==========================================
// 4. AUTHENTICATION APIs
// ==========================================

export const signup = async(email, password) => {
    const res = await api.post("/auth/signup", {
        email,
        password,
    });

    return res.data;
};

export const login = async(email, password) => {
    const res = await api.post("/auth/login", {
        email,
        password,
    });

    return res.data;
};

export const verifyEmail = async(token) => {
    const res = await api.get(
        `/auth/verify/${encodeURIComponent(token)}`
    );

    return res.data;
};

export const requestReset = async(email) => {
    const res = await api.post("/auth/request-reset", {
        email,
    });

    return res.data;
};

export const resetPassword = async(token, password) => {
    const res = await api.post(
        `/auth/reset/${encodeURIComponent(token)}`, { password }
    );

    return res.data;
};

// ==========================================
// 5. RESUME APIs
// ==========================================

// Upload resume
export const uploadResume = async(formData) => {
    const res = await api.post(
        "/resume/upload",
        formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    return res.data;
};

// Resume history
export const getResumeHistory = async(email) => {
    const res = await api.get(
        `/resume/history/${encodeURIComponent(email)}`
    );

    return res.data;
};

// Delete resume
export const deleteResume = async(id) => {
    const res = await api.delete(
        `/resume/${encodeURIComponent(id)}`
    );

    return res.data;
};

// Download resume
export const downloadResume = async(id) => {
    const res = await api.get(
        `/resume/download/${encodeURIComponent(id)}`, {
            responseType: "blob",
        }
    );

    const blobUrl = window.URL.createObjectURL(res.data);
    const link = document.createElement("a");

    link.href = blobUrl;
    link.download = "resume.pdf";

    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(blobUrl);

    return true;
};

// Resume preview URL
export const getResumePreviewUrl = (id) => {
    return `${API_URL}/resume/preview/${encodeURIComponent(id)}`;
};

// ==========================================
// 6. RESUME ANALYSIS APIs
// ==========================================

export const analyzeResume = async(email) => {
    const res = await api.post("/analysis/analyze", {
        email,
    });

    return res.data;
};

export const generateCareerPlan = async(email, targetJob) => {
    const res = await api.post("/analysis/career-plan", {
        email,
        targetJob,
    });

    return res.data;
};

export const getAnalysis = async(email) => {
    const res = await api.get(
        `/analysis/${encodeURIComponent(email)}`
    );

    return res.data;
};

export const getAnalysisHistory = async(email) => {
    const res = await api.get(
        `/analysis/history/${encodeURIComponent(email)}`
    );

    return res.data;
};

// ==========================================
// 7. ADMIN APIs
// ==========================================

export const getAdminStats = async() => {
    const res = await api.get("/admin/stats");

    return res.data;
};

// ==========================================
// 8. USER PROFILE APIs
// ==========================================

export const getProfile = async() => {
    const res = await api.get("/profile/me");

    return res.data;
};

export const updateProfile = async(payload) => {
    const res = await api.put("/profile/me", payload);

    return res.data;
};

// ==========================================
// 9. DEFAULT EXPORT
// ==========================================

export default api;