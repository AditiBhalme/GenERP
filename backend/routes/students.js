const express = require("express");
const router = express.Router();

const Student = require("../models/Student");

// ======================================================
// GET ALL STUDENTS
// Admin and Faculty only
// ======================================================

router.get("/", async (req, res) => {
    try {

        // Student users are not allowed to get all records
        if (req.user.role === "student") {
            return res.status(403).json({
                success: false,
                message: "Students are not allowed to access all student records."
            });
        }

        const students = await Student.find().sort({
            rrnNo: 1
        });

        return res.json({
            success: true,
            count: students.length,
            students
        });

    } catch (error) {

        console.error("Get students error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving students."
        });
    }
});


// ======================================================
// GET STUDENT BY RRN
//
// ADMIN   → Can access any student
// FACULTY → Can access any student
// STUDENT → Can access ONLY own RRN
// ======================================================

router.get("/rrn/:rrn", async (req, res) => {

    try {

        // RRN requested in URL
        const requestedRRN = req.params.rrn
            .trim()
            .toUpperCase();

        // Logged-in user information from JWT
        const loggedInUser = req.user;


        // ------------------------------------------------
        // Check authentication
        // ------------------------------------------------

        if (!loggedInUser) {

            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }


        // =================================================
        // ADMIN
        // =================================================

        if (loggedInUser.role === "admin") {

            const student = await Student.findOne({
                rrnNo: requestedRRN
            });

            if (!student) {

                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            return res.json({
                success: true,
                student
            });
        }


        // =================================================
        // FACULTY
        // =================================================

        if (loggedInUser.role === "faculty") {

            const student = await Student.findOne({
                rrnNo: requestedRRN
            });

            if (!student) {

                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            return res.json({
                success: true,
                student
            });
        }


        // =================================================
        // STUDENT
        // =================================================

        if (loggedInUser.role === "student") {

            // Get student's own RRN from JWT
            const ownRRN = (loggedInUser.rrn || "")
                .trim()
                .toUpperCase();


            // Student account has no RRN
            if (!ownRRN) {

                return res.status(403).json({
                    success: false,
                    message: "No RRN is assigned to this student account."
                });
            }


            // Student is trying to access another student's RRN
            if (requestedRRN !== ownRRN) {

                return res.status(403).json({
                    success: false,
                    message: "You can access only your own student record."
                });
            }


            // Student is requesting their own record
            const student = await Student.findOne({
                rrnNo: ownRRN
            });


            if (!student) {

                return res.status(404).json({
                    success: false,
                    message: "Student record not found."
                });
            }


            return res.json({
                success: true,
                student
            });
        }


        // =================================================
        // INVALID ROLE
        // =================================================

        return res.status(403).json({
            success: false,
            message: "Invalid user role."
        });

    } catch (error) {

        console.error(
            "RRN authorization error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving student."
        });
    }
});


// ======================================================
// GET STUDENTS BY GENDER
// Admin and Faculty only
// ======================================================

router.get("/gender/:gender", async (req, res) => {

    try {

        // Students cannot access this API
        if (req.user.role === "student") {

            return res.status(403).json({
                success: false,
                message: "Students are not allowed to access gender-based student records."
            });
        }

        const gender = req.params.gender.trim();

        const students = await Student.find({
            gender: {
                $regex: `^${gender}$`,
                $options: "i"
            }
        }).sort({
            rrnNo: 1
        });

        return res.json({
            success: true,
            count: students.length,
            gender,
            students
        });

    } catch (error) {

        console.error("Gender search error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while retrieving students."
        });
    }
});


// ======================================================
// EXPORT ROUTER
// ======================================================

module.exports = router;