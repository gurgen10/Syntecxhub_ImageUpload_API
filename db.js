const mongoose = require('mongoose');
require('dotenv').config();

const mongoURI = process.env.MONGO_URI;


mongoose.connect(mongoURI)

const db = mongoose.connection;

db.on('connected', () => { 
    console.log('Connected to MongoDB');
});

db.on('error', (error) => {
    console.log('Error connecting to MongoDB', error);
});

db.on('disconnected', () => {
    console.log('Disconnected from MongoDB');
});

module.exports = db;