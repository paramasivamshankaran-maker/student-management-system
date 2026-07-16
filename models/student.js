const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    regNo: {
        type: Number,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    mobile: {
        type: String,
        required: true
    },
    photo:{
        type:String
        
    }
});

module.exports = mongoose.model("Student", studentSchema);