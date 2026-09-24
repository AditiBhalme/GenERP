const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true
        },

        firstName: {
            type: String,
            default: ""
        },

        middleName: {
            type: String,
            default: ""
        },

        lastName: {
            type: String,
            default: ""
        },

        rrnNo: {
            type: String,
            required: true,
            unique: true
        },

        fatherFirstName: {
            type: String,
            default: ""
        },

        motherFirstName: {
            type: String,
            default: ""
        },

        nationality: {
            type: String,
            default: ""
        },

        gender: {
            type: String,
            default: ""
        },

        // NEW FIELDS
        department: {
            type: String,
            default: ""
        },

        present: {
            type: Number,
            default: 0
        },

        absent: {
            type: Number,
            default: 0
        },

        cgpa: {
            type: Number,
            default: 0
        },

        grade: {
            type: String,
            default: ""
        },

        eligibleForExam: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// Prevent OverwriteModelError
module.exports =
    mongoose.models.Student ||
    mongoose.model("Student", studentSchema);