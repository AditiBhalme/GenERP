const express = require("express");
const router = express.Router();

const Student = require("../models/Student");


// ======================================================
// HELPER: CALCULATE ATTENDANCE
// ======================================================

function getAttendancePercentage(student) {

    const present = Number(student.present || 0);
    const absent = Number(student.absent || 0);

    const total = present + absent;

    if (total === 0) {
        return 0;
    }

    return (present / total) * 100;
}


// ======================================================
// HELPER: FORMAT STUDENT
// ======================================================

function formatStudent(student) {

    const fullName =
        student.fullName ||
        [
            student.firstName,
            student.middleName,
            student.lastName
        ]
            .filter(Boolean)
            .join(" ");

    const attendance =
        Number(
            getAttendancePercentage(student).toFixed(2)
        );

    const examEligibility =
        student.eligibleForExam || "-";

    return {
        id: student._id,

        name: fullName,

        fullName,

        rrn: student.rrnNo,

        rrnNo: student.rrnNo,

        gender: student.gender,

        department: student.department,

        cgpa: Number(student.cgpa || 0),

        grade: student.grade || "-",

        present: Number(student.present || 0),

        absent: Number(student.absent || 0),

        attendance,

        examEligibility,

        eligibleForExam: examEligibility
    };
}


// ======================================================
// QUERY PROCESSOR
// ======================================================

async function processQuery(userQuery) {

    const query = userQuery
        .toLowerCase()
        .trim();

    console.log("----------------------------------------");
    console.log("ERP QUERY:");
    console.log(userQuery);
    console.log("----------------------------------------");


    // ==================================================
    // GET ALL STUDENTS
    // ==================================================

    const students = await Student.find({}).lean();


    // ==================================================
    // SHOW ALL STUDENT DATA
    // ==================================================

    if (
        [
            "show all data",
            "show all student data",
            "show all students",
            "show students",
            "list all students",
            "display all students",
            "all students"
        ].includes(query)
    ) {

        const formattedResults = students
            .sort((first, second) =>
                String(first.rrnNo || "").localeCompare(
                    String(second.rrnNo || "")
                )
            )
            .map(formatStudent);

        return {
            success: true,

            intent: "ALL_STUDENTS",

            type: "students",

            query: userQuery,

            filters: ["All Students"],

            count: formattedResults.length,

            students: formattedResults,

            message:
                `${formattedResults.length} student(s) found.`
        };
    }


    // ==================================================
    // HOW MANY STUDENTS?
    // ==================================================

    if (
        query.includes("how many students") ||
        query.includes("total students") ||
        query.includes("student count")
    ) {

        return {
            success: true,

            intent: "STUDENT_COUNT",

            type: "count",

            count: students.length,

            message:
                `There are ${students.length} students.`
        };
    }


    // ==================================================
    // HOW MANY FEMALE STUDENTS?
    // ==================================================

    if (
        query.includes("how many female") ||
        query.includes("female student count")
    ) {

        const femaleStudents =
            students.filter(student =>
                String(student.gender || "")
                    .toLowerCase()
                    .includes("female")
            );

        return {
            success: true,

            intent: "FEMALE_COUNT",

            type: "count",

            count: femaleStudents.length,

            message:
                `There are ${femaleStudents.length} female students.`
        };
    }


    // ==================================================
    // HOW MANY MALE STUDENTS?
    // ==================================================

    if (
        query.includes("how many male") ||
        query.includes("male student count")
    ) {

        const maleStudents =
            students.filter(student =>
                String(student.gender || "")
                    .toLowerCase()
                    .includes("male") &&
                !String(student.gender || "")
                    .toLowerCase()
                    .includes("female")
            );

        return {
            success: true,

            intent: "MALE_COUNT",

            type: "count",

            count: maleStudents.length,

            message:
                `There are ${maleStudents.length} male students.`
        };
    }


    // ==================================================
    // BUILD FILTERS
    // ==================================================

    let results = [...students];

    let filtersApplied = [];


    // ==================================================
    // FEMALE FILTER
    // ==================================================

    if (
        query.includes("female") ||
        query.includes("girls") ||
        query.includes("girl")
    ) {

        results = results.filter(student => {

            const gender =
                String(student.gender || "")
                    .toLowerCase()
                    .trim();

            return gender === "female";
        });

        filtersApplied.push("Female");
    }


    // ==================================================
    // MALE FILTER
    // ==================================================

    if (
        query.includes("male") &&
        !query.includes("female")
    ) {

        results = results.filter(student => {

            const gender =
                String(student.gender || "")
                    .toLowerCase()
                    .trim();

            return gender === "male";
        });

        filtersApplied.push("Male");
    }


    // ==================================================
    // IT / INFORMATION TECHNOLOGY
    // ==================================================

    if (
        query.includes("it students") ||
        query.includes("it student") ||
        query.includes("information technology") ||
        query.includes("information tech")
    ) {

        results = results.filter(student => {

            const department =
                String(student.department || "")
                    .toLowerCase()
                    .trim();

            return (
                department.includes("information technology") ||
                department === "it" ||
                department.includes("information tech")
            );
        });

        filtersApplied.push("Information Technology");
    }


    // ==================================================
    // CGPA ABOVE 8
    // ==================================================

    if (
        query.includes("cgpa above 8") ||
        query.includes("cgpa greater than 8") ||
        query.includes("cgpa greater 8") ||
        query.includes("cgpa > 8") ||
        query.includes("cgpa more than 8")
    ) {

        results = results.filter(student =>
            Number(student.cgpa || 0) > 8
        );

        filtersApplied.push("CGPA > 8");
    }


    // ==================================================
    // CGPA ABOVE 7
    // ==================================================

    else if (
        query.includes("cgpa above 7") ||
        query.includes("cgpa greater than 7") ||
        query.includes("cgpa > 7")
    ) {

        results = results.filter(student =>
            Number(student.cgpa || 0) > 7
        );

        filtersApplied.push("CGPA > 7");
    }


    // ==================================================
    // CGPA ABOVE 6
    // ==================================================

    else if (
        query.includes("cgpa above 6") ||
        query.includes("cgpa greater than 6") ||
        query.includes("cgpa > 6")
    ) {

        results = results.filter(student =>
            Number(student.cgpa || 0) > 6
        );

        filtersApplied.push("CGPA > 6");
    }


    // ==================================================
    // CGPA BELOW 8
    // ==================================================

    if (
        query.includes("cgpa below 8") ||
        query.includes("cgpa less than 8") ||
        query.includes("cgpa < 8")
    ) {

        results = results.filter(student =>
            Number(student.cgpa || 0) < 8
        );

        filtersApplied.push("CGPA < 8");
    }


    // ==================================================
    // ATTENDANCE BELOW 75%
    // ==================================================

    if (
        query.includes("attendance below 75") ||
        query.includes("attendance less than 75") ||
        query.includes("attendance under 75") ||
        query.includes("attendance < 75") ||
        query.includes("below 75% attendance")
    ) {

        results = results.filter(student =>
            getAttendancePercentage(student) < 75
        );

        filtersApplied.push("Attendance < 75%");
    }


    // ==================================================
    // ATTENDANCE ABOVE 75%
    // ==================================================

    if (
        query.includes("attendance above 75") ||
        query.includes("attendance greater than 75") ||
        query.includes("attendance over 75") ||
        query.includes("attendance > 75") ||
        query.includes("above 75% attendance")
    ) {

        results = results.filter(student =>
            getAttendancePercentage(student) > 75
        );

        filtersApplied.push("Attendance > 75%");
    }


    // ==================================================
    // EXAM ELIGIBLE
    // ==================================================

    if (
        query.includes("exam eligible") ||
        query.includes("exam eligible students") ||
        query.includes("eligible for exam") ||
        query.includes("eligible students")
    ) {

        results = results.filter(student => {

            const value =
                String(student.eligibleForExam || "")
                    .toLowerCase()
                    .trim();

            return (
                value === "yes" ||
                value === "eligible" ||
                value === "true"
            );
        });

        filtersApplied.push("Exam Eligible");
    }


    // ==================================================
    // EXAM NOT ELIGIBLE
    // ==================================================

    if (
        query.includes("not eligible") ||
        query.includes("exam not eligible")
    ) {

        results = results.filter(student => {

            const value =
                String(student.eligibleForExam || "")
                    .toLowerCase()
                    .trim();

            return (
                value === "no" ||
                value === "not eligible" ||
                value === "false"
            );
        });

        filtersApplied.push("Exam Not Eligible");
    }


    // ==================================================
    // GRADE P
    // ==================================================

    if (
        query.includes("grade p") ||
        query.includes("passing grade")
    ) {

        results = results.filter(student => {

            return String(student.grade || "")
                .toLowerCase()
                .trim() === "p";
        });

        filtersApplied.push("Grade P");
    }


    // ==================================================
    // GRADE F
    // ==================================================

    if (
        query.includes("grade f") ||
        query.includes("failing grade")
    ) {

        results = results.filter(student => {

            return String(student.grade || "")
                .toLowerCase()
                .trim() === "f";
        });

        filtersApplied.push("Grade F");
    }


    // ==================================================
    // SIMPLE FEMALE QUERY
    // ==================================================

    if (
        query === "show female students" ||
        query === "show all female students"
    ) {

        results = students.filter(student =>
            String(student.gender || "")
                .toLowerCase()
                .trim() === "female"
        );

        filtersApplied = ["Female"];
    }


    // ==================================================
    // SIMPLE MALE QUERY
    // ==================================================

    if (
        query === "show male students" ||
        query === "show all male students"
    ) {

        results = students.filter(student =>
            String(student.gender || "")
                .toLowerCase()
                .trim() === "male"
        );

        filtersApplied = ["Male"];
    }


    // ==================================================
    // SIMPLE IT QUERY
    // ==================================================

    if (
        query === "show it students" ||
        query === "show all it students"
    ) {

        results = students.filter(student => {

            const department =
                String(student.department || "")
                    .toLowerCase()
                    .trim();

            return (
                department.includes("information technology") ||
                department === "it"
            );
        });

        filtersApplied = ["Information Technology"];
    }


    // ==================================================
    // NO FILTER DETECTED
    // ==================================================

    if (filtersApplied.length === 0) {

        return {
            success: false,

            intent: "UNKNOWN",

            query: userQuery,

            message:
                "I could not understand this ERP query. Please ask about student information, departments, gender, CGPA, attendance, grades or exam eligibility."
        };
    }


    // ==================================================
    // FORMAT RESULTS
    // ==================================================

    const formattedResults =
        results.map(formatStudent);


    // ==================================================
    // RETURN RESULT
    // ==================================================

    return {

        success: true,

        intent: "STUDENT_FILTER",

        type: "students",

        query: userQuery,

        filters: filtersApplied,

        count: formattedResults.length,

        students: formattedResults,

        message:
            formattedResults.length === 0
                ? "No students matched the requested conditions."
                : `${formattedResults.length} student(s) matched your query.`
    };
}


// ======================================================
// POST /api/query
// ======================================================

router.post("/", async (req, res) => {

    try {

        const userQuery = req.body.query;


        // ==============================================
        // CHECK QUERY
        // ==============================================

        if (
            !userQuery ||
            typeof userQuery !== "string"
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please provide a query."
            });
        }


        // ==============================================
        // PROCESS QUERY
        // ==============================================

        const result =
            await processQuery(userQuery);


        // ==============================================
        // SEND RESPONSE
        // ==============================================

        return res.json(result);

    }

    catch (error) {

        console.error(
            "QUERY ERROR:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while processing ERP query.",

            error:
                error.message
        });
    }
});


module.exports = router;