const express = require("express");
const router = express.Router();

const Student = require("../models/Student");


// ============================================================
// GET DASHBOARD STATISTICS
// ============================================================

router.get("/", async (req, res) => {

    try {

        // ====================================================
        // TOTAL STUDENTS
        // ====================================================

        const totalStudents =
            await Student.countDocuments();


        // ====================================================
        // FEMALE STUDENTS
        // ====================================================

        const femaleStudents =
            await Student.countDocuments({
                gender: {
                    $regex: /^female$/i
                }
            });


        // ====================================================
        // MALE STUDENTS
        // ====================================================

        const maleStudents =
            await Student.countDocuments({
                gender: {
                    $regex: /^male$/i
                }
            });


        // ====================================================
        // DEPARTMENTS
        // ====================================================

        const departmentList =
            await Student.distinct("department");


        const departmentCount =
            departmentList.length;


        // ====================================================
        // EXAM ELIGIBLE
        // ====================================================

        const examEligible =
            await Student.countDocuments({
                eligibleForExam: {
                    $regex: /^eligible$/i
                }
            });


        // ====================================================
        // EXAM NOT ELIGIBLE
        // ====================================================

        const examNotEligible =
            await Student.countDocuments({
                eligibleForExam: {
                    $regex: /^not eligible$/i
                }
            });


        // ====================================================
        // AVERAGE CGPA
        // ====================================================

        const cgpaResult =
            await Student.aggregate([

                {
                    $group: {

                        _id: null,

                        averageCGPA: {
                            $avg: "$cgpa"
                        }

                    }

                }

            ]);


        const averageCGPA =
            cgpaResult.length > 0
                ? Number(
                    cgpaResult[0]
                        .averageCGPA
                        .toFixed(2)
                )
                : 0;


        // ====================================================
        // DEPARTMENT DISTRIBUTION
        // ====================================================

        const departments =
            await Student.aggregate([

                {
                    $group: {

                        _id: "$department",

                        count: {
                            $sum: 1
                        }

                    }

                },

                {
                    $sort: {

                        count: -1

                    }

                }

            ]);


        // ====================================================
        // GENDER DISTRIBUTION
        // ====================================================

        const gender =
            await Student.aggregate([

                {
                    $project: {

                        gender: {
                            $toLower: "$gender"
                        }

                    }

                },

                {
                    $group: {

                        _id: "$gender",

                        count: {
                            $sum: 1
                        }

                    }

                },

                {
                    $sort: {

                        count: -1

                    }

                }

            ]);


        // ====================================================
        // CGPA DISTRIBUTION
        // ====================================================

        const cgpaDistribution =
            await Student.aggregate([

                {
                    $group: {

                        _id: "$cgpa",

                        count: {
                            $sum: 1
                        }

                    }

                },

                {
                    $sort: {

                        _id: 1

                    }

                }

            ]);


        // ====================================================
        // SEND RESPONSE
        // ====================================================

        res.json({

            success: true,

            statistics: {

                // Basic statistics
                totalStudents:
                    totalStudents,

                femaleStudents:
                    femaleStudents,

                maleStudents:
                    maleStudents,

                departmentCount:
                    departmentCount,


                // Exam statistics
                examEligible:
                    examEligible,

                examNotEligible:
                    examNotEligible,


                // CGPA
                averageCGPA:
                    averageCGPA,


                // Charts
                departments:
                    departments,

                gender:
                    gender,

                cgpaDistribution:
                    cgpaDistribution

            }

        });

    }
    catch (error) {

        console.error(
            "Statistics error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Failed to load dashboard statistics.",

            error:
                error.message

        });

    }

});


module.exports = router;