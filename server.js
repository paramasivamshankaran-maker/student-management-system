const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const multer = require("multer");
const Student = require("./models/student");
require("dotenv").config();

const app = express();

// Middleware
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Multer Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public/uploads");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

// Home Page
app.get("/", (req, res) => {
    res.render("addStudent");
});

// Add Student
app.post("/add", upload.single("photo"), async (req, res) => {
    try {
        const student = new Student({
            regNo: req.body.regNo,
            name: req.body.name,
            department: req.body.department,
            year: req.body.year,
            mobile: req.body.mobile,
            photo: req.file ? req.file.filename : ""
        });

        await student.save();

        res.redirect("/students");
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
});

// View Students
app.get("/students", async (req, res) => {
    try {
        const search = req.query.search;

        let students;

        if (search) {
            students = await Student.find({
                name: { $regex: search, $options: "i" }
            });
        } else {
            students = await Student.find();
        }

        res.render("students", { students });
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
});

// Edit Student
app.get("/edit/:id", async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        res.render("editStudent", { student });
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
});

// Update Student
app.post("/update/:id", async (req, res) => {
    try {
        await Student.findByIdAndUpdate(req.params.id, {
            regNo: req.body.regNo,
            name: req.body.name,
            department: req.body.department,
            year: req.body.year,
            mobile: req.body.mobile
        });

        res.redirect("/students");
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
});

// Delete Student
app.get("/delete/:id", async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.redirect("/students");
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
});

// Dashboard
app.get("/dashboard", async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        res.render("dashboard", { totalStudents });
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
});

// Start Server
app.listen(process.env.PORT, () => {
    console.log("Server Running on Port " + process.env.PORT);
});