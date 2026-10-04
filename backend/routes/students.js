const express = require("express");
const router = express.Router();

const Student = require("../models/Student");

// ======================================================
// GET ALL STUDENTS
// Admin and Faculty only
// ======================================================

router.get("/", async (req, res) => {
    try {

        if (
            req.user.role !== "admin" &&
            req.user.role !== "faculty"
        ) {
            return res.status(403).json({
                success: false,
                message: "Only admin and faculty can access student records."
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
// Admin and Faculty only
// ======================================================

router.get("/rrn/:rrn", async (req, res) => {

    try {

        // RRN requested in URL
        const requestedRRN = req.params.rrn
            .trim()
            .toUpperCase();

        if (
            req.user.role !== "admin" &&
            req.user.role !== "faculty"
        ) {
            return res.status(403).json({
                success: false,
                message: "Only admin and faculty can access student records."
            });
        }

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

        if (
            req.user.role !== "admin" &&
            req.user.role !== "faculty"
        ) {

            return res.status(403).json({
                success: false,
                message: "Only admin and faculty can access student records."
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