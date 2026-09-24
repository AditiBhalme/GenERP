const mongoose = require("mongoose");
const XLSX = require("xlsx");
require("dotenv").config();

const Student = require("./models/Student");

const filePath = "../Students Data for project.xlsx";

async function importStudents() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected successfully!");

        // Read Excel file
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const rows = XLSX.utils.sheet_to_json(worksheet, {
            defval: ""
        });

        console.log("Excel rows found:", rows.length);

        // Delete old data
        await Student.deleteMany({});
        console.log("Old student data deleted.");

        // Convert Excel rows to MongoDB format
        const students = rows.map((row) => ({
            fullName: String(row["Full Name"] || "").trim(),

            firstName: String(row["First Name"] || "").trim(),

            middleName: String(row["Middle Name"] || "").trim(),

            lastName: String(row["Last Name"] || "").trim(),

            rrnNo: String(row["RRN No"] || "").trim(),

            fatherFirstName: String(
                row["Father First Name"] || ""
            ).trim(),

            motherFirstName: String(
                row["Mother First Name"] || ""
            ).trim(),

            nationality: String(
                row["Nationality"] || ""
            ).trim(),

            gender: String(
                row["Gender"] || ""
            ).trim(),

            department: String(
                row["Department"] || ""
            ).trim(),

            present: Number(row["Present"] || 0),

            absent: Number(row["Absent"] || 0),

            cgpa: Number(row["CGPA"] || 0),

            grade: String(
                row["Grade"] || ""
            ).trim(),

            eligibleForExam: String(
                row["Eligible for Exam"] || ""
            ).trim()
        }));

        // Remove completely empty rows
        const validStudents = students.filter(
            (student) => student.rrnNo !== ""
        );

        console.log(
            "Valid students to import:",
            validStudents.length
        );

        // Insert into MongoDB
        await Student.insertMany(validStudents);

        console.log(
            `✅ ${validStudents.length} students imported successfully!`
        );

        // Check one record
        const sample = await Student.findOne();

        console.log("\nSample imported student:");
        console.log(JSON.stringify(sample, null, 2));

        await mongoose.connection.close();

        console.log("\nMongoDB connection closed.");
    } catch (error) {
        console.error("❌ Import error:");
        console.error(error);

        process.exit(1);
    }
}

importStudents();