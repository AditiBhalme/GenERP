const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const router = express.Router();


// ============================================
// LOGIN
// POST /api/auth/login
// ============================================

router.post("/login", async (req, res) => {

    try {

        const {
            username,
            password,
            role
        } = req.body;


        // ========================================
        // VALIDATE INPUT
        // ========================================

        if (!username || !password || !role) {

            return res.status(400).json({
                success: false,
                message:
                    "Username, password and role are required."
            });

        }


        // ========================================
        // FIND USER
        // ========================================

        const user = await User.findOne({
            username: username.toLowerCase().trim()
        });


        if (!user) {

            return res.status(401).json({
                success: false,
                message:
                    "Invalid username or password."
            });

        }


        // ========================================
        // CHECK ROLE
        // ========================================

        if (user.role !== role) {

            return res.status(403).json({
                success: false,
                message:
                    "Incorrect role selected."
            });

        }


        // ========================================
        // CHECK PASSWORD
        // ========================================

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );


        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message:
                    "Invalid username or password."
            });

        }


        // ========================================
        // CHECK JWT SECRET
        // ========================================

        if (!process.env.JWT_SECRET) {

            console.error(
                "JWT_SECRET is not configured in .env"
            );

            return res.status(500).json({
                success: false,
                message:
                    "Server authentication configuration error."
            });

        }


        // ========================================
        // CREATE JWT TOKEN
        // ========================================

        const token = jwt.sign(

            {
                userId: user._id.toString(),
                username: user.username,
                role: user.role,
                rrn: user.rrn || ""
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "2h"
            }

        );


        // ========================================
        // SEND SUCCESS RESPONSE
        // ========================================

        return res.status(200).json({

            success: true,

            message:
                "Login successful.",

            token: token,

            user: {

                id: user._id,

                username: user.username,

                role: user.role,

                rrn: user.rrn || "",

                fullName:
                    user.fullName || ""

            }

        });

    }

    catch (error) {

        console.error(
            "Login error:"
        );

        console.error(
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error during login."

        });

    }

});


// ============================================
// IMPORTANT
// EXPORT THE EXPRESS ROUTER DIRECTLY
// ============================================

module.exports = router;