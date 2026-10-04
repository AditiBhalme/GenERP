const jwt = require("jsonwebtoken");


// ======================================================
// VERIFY JWT TOKEN
// ======================================================

function verifyToken(req, res, next) {

    try {

        // Get Authorization header
        const authHeader = req.headers.authorization;

        console.log("Authorization header:", authHeader);


        // Check header exists
        if (!authHeader) {

            return res.status(401).json({
                success: false,
                message: "Authentication token required."
            });

        }


        // Check Bearer format
        if (!authHeader.startsWith("Bearer ")) {

            return res.status(401).json({
                success: false,
                message: "Invalid authorization format."
            });

        }


        // Extract token
        const token =
            authHeader.substring(7).trim();


        // Check token exists
        if (!token) {

            return res.status(401).json({
                success: false,
                message: "Authentication token required."
            });

        }


        // Verify token
        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );


        // Save decoded user
        req.user = decoded;


        console.log("Authenticated user:", decoded);


        // Continue
        next();

    }

    catch (error) {

        console.error(
            "JWT verification error:",
            error.message
        );


        return res.status(401).json({

            success: false,

            message:
                "Invalid or expired authentication token."

        });

    }

}


// ======================================================
// ROLE AUTHORIZATION
// ======================================================

function requireRole(...allowedRoles) {

    return function (req, res, next) {

        // User should already be authenticated
        if (!req.user) {

            return res.status(401).json({

                success: false,

                message:
                    "Authentication required."

            });

        }


        // Get user role
        const userRole =
            String(req.user.role || "")
                .toLowerCase()
                .trim();


        console.log(
            "User role:",
            userRole
        );


        // Check role
        if (!allowedRoles.includes(userRole)) {

            return res.status(403).json({

                success: false,

                message:
                    "You do not have permission to access this resource."

            });

        }


        next();

    };

}


module.exports = {
    verifyToken,
    requireRole
};