const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

const MONGODB_URI = process.env.MONGODB_URI;

async function createUsers() {
    try {
        // Connect MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log("MongoDB connected successfully!");

        // Delete old demo users
        await User.deleteMany({
            username: {
                $in: ["admin", "faculty1", "student1"]
            }
        });

        console.log("Old demo users deleted.");

        // Hash password
        const hashedPassword = await bcrypt.hash("1234", 10);

        // Create users
        const users = [
            {
                username: "admin",
                password: hashedPassword,
                role: "admin",
                rrn: "",
                fullName: "ERP Administrator"
            },

            {
                username: "faculty1",
                password: hashedPassword,
                role: "faculty",
                rrn: "",
                fullName: "Faculty User"
            },

            {
                username: "student1",
                password: hashedPassword,
                role: "student",
                rrn: "TBIT23001",
                fullName: "ADITI PRAMOD BHALME"
            }
        ];

        // Insert users
        await User.insertMany(users);

        console.log("----------------------------------------");
        console.log("Users created successfully!");
        console.log("----------------------------------------");
        console.log("Admin   : admin / 1234");
        console.log("Faculty : faculty1 / 1234");
        console.log("Student : student1 / 1234");
        console.log("----------------------------------------");

    } catch (error) {
        console.error("User creation failed:");
        console.error(error.message);

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed.");
    }
}

createUsers();