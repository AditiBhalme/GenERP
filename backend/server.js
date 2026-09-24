const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();


// ============================================
// ROUTES
// ============================================

const studentRoutes = require("./routes/students");
const queryRoutes = require("./routes/query");
const statsRoutes = require("./routes/stats");
const reportRoutes = require("./routes/reports");
const authRoutes = require("./routes/auth");


// ============================================
// JWT AUTHENTICATION MIDDLEWARE
// ============================================

const {
    verifyToken,
    requireRole
} = require("./middleware/authMiddleware");


// ============================================
// EXPRESS APP
// ============================================

const app = express();


// ============================================
// GENERAL MIDDLEWARE
// ============================================

app.use(cors());

app.use(express.json());


// ============================================
// PUBLIC AUTHENTICATION ROUTE
// ============================================
//
// Login does NOT require a JWT.
// User must first login to receive a JWT.
//

app.use(
    "/api/auth",
    authRoutes
);


// ============================================
// PROTECTED STUDENT APIs
// ============================================
//
// All users who are logged in can reach
// the student API for now.
//
// Later we will add an additional restriction:
// Student → only their own RRN
// Faculty → student records
// Admin → full access
//

app.use(
    "/api/students",
    verifyToken,
    studentRoutes
);


// ============================================
// PROTECTED AI QUERY API
// ============================================
//
// Only Admin and Faculty can use
// the conversational AI ERP query system.
//

app.use(
    "/api/query",
    verifyToken,
    requireRole("admin", "faculty"),
    queryRoutes
);


// ============================================
// PROTECTED STATISTICS API
// ============================================
//
// Only Admin and Faculty can access
// ERP statistics.
//

app.use(
    "/api/stats",
    verifyToken,
    requireRole("admin", "faculty"),
    statsRoutes
);


// ============================================
// PROTECTED REPORT API
// ============================================
//
// Only Admin and Faculty can generate/download
// ERP reports.
//

app.use(
    "/api/reports",
    verifyToken,
    requireRole("admin", "faculty"),
    reportRoutes
);


// ============================================
// HOME ROUTE
// ============================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "TGPCET ERP Backend is running successfully!"
    });

});


// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {

    res.json({

        success: true,

        message: "Backend and API are working correctly",

        database: "MongoDB"

    });

});


// ============================================
// MONGODB CONNECTION
// ============================================

async function connectDatabase() {

    try {

        await mongoose.connect(
            process.env.MONGODB_URI
        );

        console.log(
            "MongoDB connected successfully!"
        );

    }

    catch (error) {

        console.error(
            "MongoDB connection failed!"
        );

        console.error(
            error.message
        );

    }

}


// ============================================
// START SERVER
// ============================================

const PORT =
    process.env.PORT || 5000;


app.listen(
    PORT,

    async () => {

        console.log(
            "----------------------------------------"
        );

        console.log(
            "TGPCET ERP Backend"
        );

        console.log(
            "----------------------------------------"
        );

        console.log(
            `Server running on http://localhost:${PORT}`
        );

        console.log(
            "----------------------------------------"
        );

        await connectDatabase();

    }
);