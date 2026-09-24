// =====================================================
// TGPCET ERP
// MULTI-CONDITION AI QUERY ROUTE
// =====================================================

const express = require("express");

const router =
    express.Router();

const Student =
    require("../models/Student");

const {
    understandQuery
} =
    require("../services/aiService");


// =====================================================
// ESCAPE REGEX
// =====================================================

function escapeRegex(value) {

    return String(value)
        .replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

}


// =====================================================
// CALCULATE ATTENDANCE
// =====================================================

function calculateAttendance(
    student
) {

    const present =
        Number(
            student.present || 0
        );

    const absent =
        Number(
            student.absent || 0
        );

    const total =
        present + absent;


    if (total <= 0) {

        return 0;

    }


    return (
        present /
        total *
        100
    );

}


// =====================================================
// BUILD MONGODB FILTER
// =====================================================

function buildMongoFilter(
    filters
) {

    const mongoFilter = {};

    // -----------------------------------------------------
    // GENDER
    // -----------------------------------------------------

    if (
        filters.gender === "FEMALE"
    ) {

        mongoFilter.gender = {
            $regex:
                /^female$/i
        };

    }

    else if (
        filters.gender === "MALE"
    ) {

        mongoFilter.gender = {
            $regex:
                /^male$/i
        };

    }


    // -----------------------------------------------------
    // DEPARTMENT
    // -----------------------------------------------------

    if (
        filters.department
    ) {

        mongoFilter.department = {

            $regex:
                new RegExp(
                    `^${escapeRegex(
                        filters.department
                    )}$`,
                    "i"
                )

        };

    }


    // -----------------------------------------------------
    // GRADE
    // -----------------------------------------------------

    if (
        filters.grade &&
        filters.grade !== "UNKNOWN"
    ) {

        mongoFilter.grade = {

            $regex:
                new RegExp(
                    `^${escapeRegex(
                        filters.grade
                    )}$`,
                    "i"
                )

        };

    }


    // -----------------------------------------------------
    // RRN
    // -----------------------------------------------------

    if (
        filters.rrn
    ) {

        mongoFilter.rrnNo =
            filters.rrn
                .trim()
                .toUpperCase();

    }


    // -----------------------------------------------------
    // EXAM ELIGIBILITY
    // -----------------------------------------------------

    if (
        filters.eligibleForExam ===
        "ELIGIBLE"
    ) {

        mongoFilter.eligibleForExam = {

            $regex:
                /^eligible$/i

        };

    }

    else if (
        filters.eligibleForExam ===
        "NOT_ELIGIBLE"
    ) {

        mongoFilter.eligibleForExam = {

            $regex:
                /^not eligible$/i

        };

    }


    // -----------------------------------------------------
    // CGPA
    // -----------------------------------------------------

    if (
        Number(filters.cgpa) > 0
    ) {

        const cgpa =
            Number(
                filters.cgpa
            );


        switch (
            filters.cgpaOperator
        ) {

            case "GREATER_THAN":

                mongoFilter.cgpa = {
                    $gt: cgpa
                };

                break;


            case "GREATER_THAN_OR_EQUAL":

                mongoFilter.cgpa = {
                    $gte: cgpa
                };

                break;


            case "LESS_THAN":

                mongoFilter.cgpa = {
                    $lt: cgpa
                };

                break;


            case "LESS_THAN_OR_EQUAL":

                mongoFilter.cgpa = {
                    $lte: cgpa
                };

                break;


            case "EQUAL":

                mongoFilter.cgpa =
                    cgpa;

                break;

        }

    }


    return mongoFilter;

}


// =====================================================
// GET FILTERED STUDENTS
// =====================================================

async function getFilteredStudents(
    filters
) {

    const mongoFilter =
        buildMongoFilter(
            filters
        );


    console.log(
        "MongoDB Filter:",
        JSON.stringify(
            mongoFilter,
            null,
            2
        )
    );


    let students =
        await Student.find(
            mongoFilter
        )
        .select("-__v")
        .sort({
            fullName: 1
        });


    // -----------------------------------------------------
    // ATTENDANCE FILTER
    // -----------------------------------------------------

    if (
        filters.attendanceCondition ===
            "BELOW_75" ||
        filters.attendanceCondition ===
            "ABOVE_OR_EQUAL_75"
    ) {

        students =
            students.filter(
                student => {

                    const attendance =
                        calculateAttendance(
                            student
                        );


                    if (
                        filters.attendanceCondition ===
                        "BELOW_75"
                    ) {

                        return (
                            attendance < 75
                        );

                    }


                    return (
                        attendance >= 75
                    );

                }
            );

    }


    return students;

}


// =====================================================
// FORMAT STUDENT
// =====================================================

function formatStudent(
    student
) {

    const attendance =
        calculateAttendance(
            student
        );


    return {

        fullName:
            student.fullName,

        firstName:
            student.firstName,

        middleName:
            student.middleName,

        lastName:
            student.lastName,

        rrn:
            student.rrnNo,

        rrnNo:
            student.rrnNo,

        fatherFirstName:
            student.fatherFirstName,

        motherFirstName:
            student.motherFirstName,

        nationality:
            student.nationality,

        gender:
            student.gender,

        department:
            student.department,

        present:
            student.present,

        absent:
            student.absent,

        attendance:
            Number(
                attendance.toFixed(2)
            ),

        cgpa:
            student.cgpa,

        grade:
            student.grade,

        eligibleForExam:
            student.eligibleForExam

    };

}


// =====================================================
// POST /api/query
// =====================================================

router.post(
    "/",
    async (
        req,
        res
    ) => {

        try {

            const userQuery =
                req.body.query;


            // =================================================
            // VALIDATION
            // =================================================

            if (
                !userQuery ||
                !userQuery.trim()
            ) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Please enter a query."

                });

            }


            console.log(
                "===================================="
            );

            console.log(
                "User Query:",
                userQuery
            );


            // =================================================
            // AI UNDERSTANDING
            // =================================================

            const aiResult =
                await understandQuery(
                    userQuery
                );


            console.log(
                "AI Filters:",
                aiResult
            );


            // =================================================
            // STUDENT COUNT
            // =================================================

            if (
                aiResult.intent ===
                "STUDENT_COUNT"
            ) {

                const count =
                    await Student.countDocuments();


                return res.json({

                    success:
                        true,

                    intent:
                        "STUDENT_COUNT",

                    count:
                        count,

                    query:
                        userQuery

                });

            }


            // =================================================
            // STUDENT BY RRN
            // =================================================

            if (
                aiResult.intent ===
                "STUDENT_BY_RRN"
            ) {

                if (
                    !aiResult.rrn
                ) {

                    return res.json({

                        success:
                            false,

                        intent:
                            "STUDENT_BY_RRN",

                        message:
                            "Please provide a valid RRN."

                    });

                }


                const student =
                    await Student.findOne({

                        rrnNo:
                            aiResult.rrn

                    })
                    .select("-__v");


                if (!student) {

                    return res.json({

                        success:
                            false,

                        intent:
                            "STUDENT_BY_RRN",

                        message:
                            `No student found with RRN ${aiResult.rrn}.`

                    });

                }


                return res.json({

                    success:
                        true,

                    intent:
                        "STUDENT_BY_RRN",

                    rrn:
                        aiResult.rrn,

                    count:
                        1,

                    students: [

                        formatStudent(
                            student
                        )

                    ],

                    student:
                        formatStudent(
                            student
                        ),

                    query:
                        userQuery

                });

            }


            // =================================================
            // MULTI-CONDITION STUDENT SEARCH
            // =================================================

            if (
                aiResult.intent ===
                "STUDENT_SEARCH"
            ) {

                const students =
                    await getFilteredStudents(
                        aiResult
                    );


                const formattedStudents =
                    students.map(
                        formatStudent
                    );


                // ------------------------------------------------
                // AVERAGE CGPA
                // ------------------------------------------------

                let averageCGPA =
                    0;


                if (
                    formattedStudents.length
                ) {

                    const totalCGPA =
                        formattedStudents.reduce(
                            (
                                sum,
                                student
                            ) =>
                                sum +
                                Number(
                                    student.cgpa ||
                                    0
                                ),
                            0
                        );


                    averageCGPA =
                        Number(
                            (
                                totalCGPA /
                                formattedStudents.length
                            ).toFixed(2)
                        );

                }


                // ------------------------------------------------
                // RESPONSE
                // ------------------------------------------------

                return res.json({

                    success:
                        true,

                    intent:
                        "STUDENT_SEARCH",

                    query:
                        userQuery,

                    filters: {

                        rrn:
                            aiResult.rrn,

                        gender:
                            aiResult.gender,

                        department:
                            aiResult.department,

                        grade:
                            aiResult.grade,

                        cgpaOperator:
                            aiResult.cgpaOperator,

                        cgpa:
                            aiResult.cgpa,

                        eligibleForExam:
                            aiResult.eligibleForExam,

                        attendanceCondition:
                            aiResult.attendanceCondition

                    },

                    count:
                        formattedStudents.length,

                    averageCGPA:
                        averageCGPA,

                    students:
                        formattedStudents

                });

            }


            // =================================================
            // UNKNOWN
            // =================================================

            return res.json({

                success:
                    false,

                intent:
                    "UNKNOWN",

                query:
                    userQuery,

                message:
                    "I could not understand this ERP query. Please ask about student information, departments, gender, CGPA, attendance, grades or exam eligibility."

            });

        }

        catch (error) {

            console.error(
                "ERP Query Error:",
                error
            );


            return res.status(500).json({

                success:
                    false,

                message:
                    "Server error while processing the ERP query.",

                error:
                    error.message

            });

        }

    }
);


// =====================================================
// EXPORT
// =====================================================

module.exports =
    router;