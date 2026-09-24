const express = require("express");
const XLSX = require("xlsx");
const PDFDocument = require("pdfkit");

const router = express.Router();


// ============================================================
// EXCEL REPORT
// ============================================================

router.post("/excel", async (req, res) => {

    try {

        const {
            students = [],
            title = "ERP Student Report"
        } = req.body;

        if (!Array.isArray(students) || students.length === 0) {

            return res.status(400).json({
                success: false,
                message: "No student data available for Excel report."
            });

        }


        // ----------------------------------------------------
        // Prepare Excel data
        // ----------------------------------------------------

        const excelData = students.map((student, index) => {

            return {

                "Sr. No.": index + 1,

                "Full Name":
                    student.fullName ||
                    student.FullName ||
                    "",

                "First Name":
                    student.firstName ||
                    "",

                "Middle Name":
                    student.middleName ||
                    "",

                "Last Name":
                    student.lastName ||
                    "",

                "RRN No":
                    student.rrnNo ||
                    student.rrn ||
                    "",

                "Father Name":
                    student.fatherFirstName ||
                    "",

                "Mother Name":
                    student.motherFirstName ||
                    "",

                "Nationality":
                    student.nationality ||
                    "",

                "Gender":
                    student.gender ||
                    "",

                "Department":
                    student.department ||
                    "",

                "Present":
                    student.present ??
                    "",

                "Absent":
                    student.absent ??
                    "",

                "CGPA":
                    student.cgpa ??
                    "",

                "Grade":
                    student.grade ||
                    "",

                "Eligible for Exam":
                    student.eligibleForExam ||
                    ""

            };

        });


        // ----------------------------------------------------
        // Create workbook
        // ----------------------------------------------------

        const workbook =
            XLSX.utils.book_new();


        const worksheet =
            XLSX.utils.json_to_sheet(
                excelData
            );


        // ----------------------------------------------------
        // Set column widths
        // ----------------------------------------------------

        worksheet["!cols"] = [

            { wch: 8 },
            { wch: 30 },
            { wch: 18 },
            { wch: 18 },
            { wch: 18 },
            { wch: 15 },
            { wch: 20 },
            { wch: 20 },
            { wch: 15 },
            { wch: 12 },
            { wch: 30 },
            { wch: 10 },
            { wch: 10 },
            { wch: 10 },
            { wch: 10 },
            { wch: 20 }

        ];


        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "ERP Report"
        );


        // ----------------------------------------------------
        // Create Excel buffer
        // ----------------------------------------------------

        const buffer =
            XLSX.write(
                workbook,
                {
                    type: "buffer",
                    bookType: "xlsx"
                }
            );


        const safeTitle =
            String(title)
                .replace(/[^a-z0-9]/gi, "_")
                .substring(0, 60);


        // ----------------------------------------------------
        // Send file
        // ----------------------------------------------------

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${safeTitle}.xlsx"`
        );


        res.send(buffer);


    } catch (error) {

        console.error(
            "Excel report error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to generate Excel report.",

            error:
                error.message

        });

    }

});


// ============================================================
// PDF REPORT
// ============================================================

router.post("/pdf", async (req, res) => {

    try {

        const {
            students = [],
            title = "ERP Student Report"
        } = req.body;


        if (
            !Array.isArray(students) ||
            students.length === 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "No student data available for PDF report."

            });

        }


        // ----------------------------------------------------
        // Create PDF
        // ----------------------------------------------------

        const doc =
            new PDFDocument({

                size: "A4",

                margin: 40

            });


        const safeTitle =
            String(title)
                .replace(/[^a-z0-9]/gi, "_")
                .substring(0, 60);


        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${safeTitle}.pdf"`
        );


        doc.pipe(res);


        // ----------------------------------------------------
        // PDF Header
        // ----------------------------------------------------

        doc
            .fontSize(18)
            .font("Helvetica-Bold")
            .text(
                "CMS PORTAL",
                {
                    align: "center"
                }
            );


        doc
            .moveDown(0.3)
            .fontSize(14)
            .font("Helvetica-Bold")
            .text(
                title,
                {
                    align: "center"
                }
            );


        doc
            .moveDown(0.5)
            .fontSize(9)
            .font("Helvetica")
            .text(
                `Generated on: ${new Date().toLocaleString()}`,
                {
                    align: "center"
                }
            );


        doc.moveDown(1);


        // ----------------------------------------------------
        // Summary
        // ----------------------------------------------------

        const totalStudents =
            students.length;


        const cgpaValues =
            students
                .map(
                    student =>
                        Number(student.cgpa)
                )
                .filter(
                    value =>
                        !Number.isNaN(value)
                );


        const averageCGPA =
            cgpaValues.length > 0

                ? (
                    cgpaValues.reduce(
                        (sum, value) =>
                            sum + value,
                        0
                    ) /
                    cgpaValues.length
                ).toFixed(2)

                : "0.00";


        doc
            .fontSize(11)
            .font("Helvetica-Bold")
            .text("Report Summary");


        doc
            .moveDown(0.3)
            .fontSize(10)
            .font("Helvetica")
            .text(
                `Total Students: ${totalStudents}`
            );


        doc
            .text(
                `Average CGPA: ${averageCGPA}`
            );


        doc.moveDown(1);


        // ----------------------------------------------------
        // Student records
        // ----------------------------------------------------

        students.forEach(
            (student, index) => {

                // Create a new page when needed
                if (
                    doc.y > 700
                ) {

                    doc.addPage();

                }


                const name =
                    student.fullName ||
                    student.FullName ||
                    "Unknown Student";


                const rrn =
                    student.rrnNo ||
                    student.rrn ||
                    "-";


                const gender =
                    student.gender ||
                    "-";


                const department =
                    student.department ||
                    "-";


                const cgpa =
                    student.cgpa ??
                    "-";


                const grade =
                    student.grade ||
                    "-";


                const present =
                    student.present ??
                    "-";


                const absent =
                    student.absent ??
                    "-";


                const eligibility =
                    student.eligibleForExam ||
                    "-";


                doc
                    .fontSize(10)
                    .font("Helvetica-Bold")
                    .text(
                        `${index + 1}. ${name}`
                    );


                doc
                    .fontSize(9)
                    .font("Helvetica")
                    .text(
                        `RRN: ${rrn}`
                    );


                doc
                    .text(
                        `Gender: ${gender}`
                    );


                doc
                    .text(
                        `Department: ${department}`
                    );


                doc
                    .text(
                        `CGPA: ${cgpa}    Grade: ${grade}`
                    );


                doc
                    .text(
                        `Present: ${present}    Absent: ${absent}`
                    );


                doc
                    .text(
                        `Exam Eligibility: ${eligibility}`
                    );


                doc.moveDown(0.6);

            }
        );


        // ----------------------------------------------------
        // Footer
        // ----------------------------------------------------

        doc
            .fontSize(8)
            .font("Helvetica")
            .text(
                "CMS PORTAL - Generated using Generative AI Framework",
                40,
                760,
                {
                    align: "center",
                    width: 515
                }
            );


        doc.end();


    } catch (error) {

        console.error(
            "PDF report error:",
            error
        );


        if (!res.headersSent) {

            res.status(500).json({

                success: false,

                message:
                    "Failed to generate PDF report.",

                error:
                    error.message

            });

        }

    }

});


module.exports = router;