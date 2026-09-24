const jwt = require("jsonwebtoken");


// ============================================
// VERIFY JWT TOKEN
// ============================================

function verifyToken(req, res, next) {

    try {

        // Get Authorization header
        const authHeader = req.headers.authorization;


        // Check whether token exists
        if (!authHeader) {

            return res.status(401).json({
                success: false,
                message: "Access denied. Authentication token required."
            });

        }


        // Expected format:
        // Bearer TOKEN

        const parts = authHeader.split(" ");


        if (
            parts.length !== 2 ||
            parts[0] !== "Bearer"
        ) {

            return res.status(401).json({
                success: false,
                message: "Invalid authorization format."
            });

        }


        const token = parts[1];


        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // Store user information in request
        req.user = decoded;


        // Continue
        next();

    }

    catch (error) {

        console.error(
            "JWT verification failed:",
            error.message
        );


        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });

    }

}


// ============================================
// ROLE AUTHORIZATION
// ============================================

function requireRole(...allowedRoles) {

    return (req, res, next) => {

        if (!req.user) {

            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });

        }


        if (!allowedRoles.includes(req.user.role)) {

            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource."
            });

        }


        next();

    };

}


module.exports = {
    verifyToken,
    requireRole
};