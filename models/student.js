const mongoose = require('mongoose');

const imageFileSchema = new mongoose.Schema(
    {
        originalName: { type: String },
        filename: { type: String, required: true },
        path: { type: String, required: true },
        url: { type: String, required: true },
        mimetype: { type: String },
        size: { type: Number },
    },
    { _id: false },
);

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: false },
    email: { type: String, required: false, sparse: true, unique: true },
    phone: { type: String, required: false },
    address: { type: String, required: false },
    image: { type: imageFileSchema, required: false },
});

module.exports = mongoose.model('Student', studentSchema);